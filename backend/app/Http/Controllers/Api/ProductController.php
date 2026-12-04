<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use App\Models\Image;
use App\Models\Product;
use App\Models\Shop;
use App\Models\User;
use Exception;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;

class ProductController extends Controller
{

    public function __invoke()
    {
        $products = Product::select('*')->with('images')->get();

        return $this->sendResponse($products, 'Products Fetched');
    }

    public function get($id)
    {
        $product = Product::with('images')
            ->findOrFail($id);
        return $this->sendResponse($product, 'Product Fetched');
    }

    /**
     * Store new product in database.
     */
    public function create(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required',
            'description' => 'nullable|string',
            'price_min' => 'nullable|numeric|min:0',
            'price_max' => 'nullable|numeric|sometimes:gt:price_min',
            'available' => 'required|integer',
            'unit' => 'nullable|string|max:16',
            'shop_id' => 'required|exists:shops,id',
            'new_images.*' => 'image|mimes:jpeg,png,jpg,gif,webp|max:2048'
        ]);

        if ($validator->fails()) {
            Log::error('Error in ProductController@create: ' . $validator->errors());
            return $this->sendError('Error validation', $validator->errors());
        }

        try {
            $user = $request->user();

            // Only verified user can add/edit products 
            if (!$user || !$user->email_verified_at) {
                $this->sendError('Unauthorized.', __('auth.unauthorized'), 403);
            }

            $shop = Shop::findOrFail($request->shop_id);
            // authorize modification if user is shop owner
            $this->authorize('create', $shop);
            DB::beginTransaction();

            // Create product
            $product = new Product($request->except('new_images'));
            $product->created_at = now();
            $product->save();

            // Handle images
            if ($request->hasFile('new_images')) {
                foreach ($request->file('new_images') as $imageFile) {
                    // Create image record first to get the ID
                    $image = Image::create([
                        'product_id' => $product->id,
                        'original_name' => $imageFile->getClientOriginalName(),
                        'mime_type' => $imageFile->getMimeType()
                    ]);

                    // Use the image ID for the filename
                    $extension = $imageFile->getClientOriginalExtension();
                    $fileName = "image{$image->id}.{$extension}";
                    $directory = public_path("images/products/{$product->id}");
                    $imageFile->move($directory, $fileName);

                    // Update the image record with the file path
                    $image->update([
                        'file_path' => "images/products/{$product->id}/{$fileName}"
                    ]);
                }
            }

            DB::commit();
            return $this->sendResponse($product->load('images'), __('messages.product_create_success'), 201);
        } catch (AuthorizationException $e) {
            Log::error('Authorization error in ProductController@create: ' . $e->getMessage());
            return $this->sendError('You do not have permission to perform this action.', $e->getMessage(), 403);
        } catch (Exception $e) {
            DB::rollBack();
            Log::error('Error in ProductController@create: ' . $e->getMessage());
            return $this->sendError('Error creating product', $e->getMessage(), 500);
        }
    }

    /**
     * Update Product based on given ID.
     * @param integer $id Product ID.
     */
    public function update($id, Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required',
            'description' => 'nullable|string',
            'price_min' => 'nullable|numeric|min:0',
            'price_max' => 'nullable|numeric|sometimes:gt:price_min',
            'available' => 'required|string',
            'unit' => 'nullable|string|max:16',
            'shop_id' => 'required|exists:shops,id',
            'new_images.*' => 'nullable|file|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'deleted_images_ids.*' => 'nullable|string|exists:images,id'
        ]);

        if ($validator->fails()) {
            Log::error('Error in ProductController@update: ' . $validator->errors());
            return $this->sendError('Error validation', $validator->errors());
        }

        try {
            $user = auth()->user();

            if (!$user || !$user->email_verified_at) {
                return $this->sendError('Unauthorized', 'Only verified users can edit products.', 403);
            }

            $shop = Shop::findOrFail($request->shop_id);
            // authorize modification if user is shop owner or shop is unclaimed
            $this->authorize('update', $shop);

            DB::beginTransaction();

            $product = Product::findOrFail($id);
            $product->fill($request->except(['new_images', 'deleted_image_ids', 'shop_id']));
            $product->updated_at = now();
            $product->save();

            // Handle deleted images
            if ($request->has('deleted_image_ids')) {
                $imagesToDelete = Image::where('product_id', $product->id)
                    ->whereIn('id', $request->deleted_image_ids)
                    ->get();

                foreach ($imagesToDelete as $image) {
                    // Delete the physical file
                    $filePath = public_path($image->file_path);
                    if (File::exists($filePath)) {
                        File::delete($filePath);
                    }
                    $image->delete();
                }
            }

            // Handle new images
            if ($request->hasFile('new_images')) {
                foreach ($request->file('new_images') as $imageFile) {
                    // Create image record first to get the ID
                    $image = Image::create([
                        'product_id' => $product->id,
                        'original_name' => $imageFile->getClientOriginalName(),
                        'mime_type' => $imageFile->getMimeType()
                    ]);

                    // Use the image ID for the filename
                    $extension = $imageFile->getClientOriginalExtension();
                    $fileName = "image{$image->id}.{$extension}";
                    $imageFile->move(public_path('images/products'), $fileName);

                    // Update the image record with the file path
                    $image->update(['file_path' => "images/products/{$fileName}"
                    ]);
                }
            }

            DB::commit();
            return $this->sendResponse($product->load('images'), __('messages.product_update_success'));
        } catch (AuthorizationException $e) {
            Log::error('Authorization error in ProductController@update: ' . $e->getMessage());
            return $this->sendError('Seul le propriétaire peut modifier ce shop.', $e->getMessage(), 403);
        } catch (QueryException $e) {
            DB::rollBack();
            Log::error('DB Error in ProductController@update: ' . $e->getMessage());
            return $this->sendError('Error creating product', $e->getMessage(), 500);
        } catch (Exception $e) {
            DB::rollBack();
            Log::error('Error in ProductController@update: ' . $e->getMessage());
            return $this->sendError('Error updating product', $e->getMessage(), 500);
        }
    }

    /**
     * Destroy Product based on given ID.
     */
    public function delete($id, Request $request)
    {
        $user = auth()->user();

        if (!$user || !$user->email_verified_at) {
            return $this->sendError('Unauthorized', 'Only verified users can edit products.', 403);
        }

        // verify ownership
        $product = Product::findOrFail($id);

        $shop = Shop::findOrFail($product->shop_id);
        $this->authorize('delete_product', $shop);

        try {
            DB::beginTransaction();

            // Delete all associated image files
            foreach ($product->images as $image) {
                $filePath = public_path($image->file_path);
                if (File::exists($filePath)) {
                    File::delete($filePath);
                }
            }

            // Delete the product (will cascade delete image records)
            $product->delete();

            // Delete the directory if it's empty
            $directoryPath = public_path("images/products/{$id}");
            if (File::exists($directoryPath) && count(File::files($directoryPath)) === 0) {
                File::deleteDirectory($directoryPath);
            }

            DB::commit();
            return $this->sendResponse([], __('messages.product_delete_success'));
        } catch (AuthorizationException $e) {
            Log::error('Authorization error in ProductController@delete: ' . $e->getMessage());
            return $this->sendError('Only the owner can delete this shop.', $e->getMessage(), 403);
        } catch (Exception $e) {
            DB::rollBack();
            Log::error('Error in ProductController@delete: ' . $e->getMessage());
            return $this->sendError('Error deleting product', $e->getMessage(), 500);
        }
    }
}
