<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Shop;
use App\Models\Image;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;
use Exception;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Support\Facades\File;

class ShopController extends Controller
{
    public function index(Request $request, $latitude, $longitude)
    {
        try {
            $MAX_FETCHED = 20;

            // Get search term and category from request
            $searchTerm = $request->search;
            $category = $request->category; // Default empty
            $city = $request->city; // Default empty
            $orderBy = $request->orderby ?? 'distance'; // Default empty

            // Base query: active shops with distance
            $shopsQuery = Shop::withDistanceFrom($latitude, $longitude)
                ->where('status', 1)
                ->with(['images', 'categories', 'type', 'createdBy', 'products.images']);

            /* -------------------------------- SEARCH & FILTERS -------------------------------- */
            // Apply search filtering (shop name or product name)
            if (!empty($searchTerm)) {
                $shopsQuery->where(function ($query) use ($searchTerm) {
                    $query->where('name', 'LIKE', "%$searchTerm%")
                        ->orWhereHas('products', fn($q) => $q->where('name', 'LIKE', "%$searchTerm%"));
                });
            }

            // Apply city filtering (only if city is provided)
            if (!empty($city)) {
                $shopsQuery->where('city', 'LIKE', "%$city%");
            }

            // Apply category filtering (only if category is provided)
            if (!empty($category)) {
                $shopsQuery->whereHas('categories', fn($q) => $q->where('categories.id', $category));
            }

            /* --------------------------------- SORTING & PAGINATION -------------------------------- */
            // Order by distance and paginate
            $shops = $shopsQuery->orderBy($orderBy, 'asc')->paginate($MAX_FETCHED);

            return response()->json($shops);
        } catch (Exception $e) {
            Log::error('Error in ShopController@index: ' . $e->getMessage());
            return $this->sendError('Error fetching shops', $e->getMessage(), 500);
        }
    }

    public function index_wp(Request $request)
    {
        $query = Shop::query()
            ->with('createdBy:id,email'); // Load owner and category relationships

        // Status Filter
        if ($request->filled('status')) { // <-- 'filled()' ensures 0 is not ignored
            $query->where('status', $request->status);
        }

        // Search Filter
        if (!empty($request->search)) {
            $query->where('name', 'LIKE', '%' . $request->search . '%');
        }

        // Apply ordering
        $valid_columns = ['name', 'created_at', 'updated_at', 'status'];
        $orderBy = in_array($request->orderby, $valid_columns) ? $request->orderby : 'created_at';
        $order = in_array($request->order, ['asc', 'desc']) ? $request->order : 'desc';

        $query->orderBy($orderBy, $order);

        return $query->paginate($request->per_page ?? 10);
    }

    /**
     * Returns shops drafts (status=0). Used in WordPress for shops approval.
     */
    public function drafts(Request $request)
    {
        $perPage = request('per_page', 10); // Default to 10 per page
        $orderBy = request('orderby', 'created_at'); // Default ordering
        $order = request('order', 'desc'); // Default order direction
        $search = request('search'); // Search term

        $query = Shop::with(['createdBy:id,email'])
            ->select(['id', 'name', 'status', 'created_at', 'updated_at', 'created_by'])
            ->where('status', 0); // Draft shops only

        // Apply search filter (if provided)
        if (!empty($search)) {
            $query->where('name', 'LIKE', '%' . $search . '%');
        }

        // Apply ordering (default: created_at DESC)
        $query->orderBy($orderBy, $order);

        // Paginate the results
        $draftShops = $query->paginate($perPage);


        return $draftShops;
    }

    /**
     * WIP - Returns number of unique countries from shops.
     */
    public function countries_count()
    {
        $mapping = [
            'CH' => 'Switzerland',
            'CHE' => 'Switzerland',
            'Switzerland' => 'Switzerland',
            'Schweiz' => 'Switzerland',
            'Svizzera' => 'Switzerland',
            'Suisse' => 'Switzerland',
            'FR' => 'France',
            'FRA' => 'France',
            'France' => 'France',
        ];

        $distinctCountries = DB::table('shops')
            ->get()
            ->map(function ($item) use ($mapping) {
                return $mapping[$item->country] ?? $item->country;
            })
            ->unique()
            ->count();

        return $this->sendResponse($distinctCountries, ('Shops countries count returned'));
    }

    /**
     * Returns the number of shops.
     */
    public function count()
    {
        $shopsCount = Shop::count();

        return $this->sendResponse($shopsCount, 'Shops count returned successfully.');
    }

    public function get($id, $latitude = null, $longitude = null)
    {
        try {
            // Include distance if latitude and longitude are provided
            if ($latitude !== null && $longitude !== null) {
                $shop = Shop::withDistanceFrom($latitude, $longitude)
                    ->with(['images', 'categories', 'type', 'createdBy', 'products.images'])
                    ->findOrFail($id);
            } else {
                // If no latitude and longitude, just fetch the shop
                $shop = Shop::with('users', 'images', 'type', 'products', 'categories', 'createdBy')
                    ->findOrFail($id);
            }
            if (!$shop) {
                return response()->json(null, 404);
            }
            return response()->json($shop);
        } catch (Exception $e) {
            Log::error('Error in ShopController@get: ' . $e->getMessage());
            return response()->json(null, 404);
        }
    }

    private $imageBasePath = 'images/shops/';

    public function create(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'address' => 'required|string',
            'latitude' => 'required',
            'longitude' => 'required',
            'state' => 'required|string|max:255',
            'city' => 'required|string|max:255',
            'zip' => 'required|string|max:10',
            'country' => 'required|string|max:255',
            'openingTime' => 'nullable|string|max:255',
            'phone' => 'required|string|max:100',
            'website' => 'nullable|string',
            'user_id' => 'nullable|exists:users,id',
            'type_id' => 'required|exists:types,id',
            'categories_ids' => 'array|exists:categories,id',
            'new_images.*' => 'nullable|file|mimes:jpeg,png,jpg,gif,webp|max:2048'
        ]);

        if ($validator->fails()) {
            Log::error('Error in ShopController@create: ' . $validator->errors());
            return $this->sendError('Error validation:' . $validator->errors(), $validator->errors());
        }

        try {
            DB::beginTransaction();

            // Create shop
            $shop = new Shop($request->only(['name', 'description', 'address', 'latitude', 'longitude', 'state', 'city', 'zip', 'country', 'openingTime', 'phone', 'website', 'user_id', 'type_id']));
            $shop->created_at = now();

            // Handles creator
            $shop->createdBy()->associate($request->user());

            $shop->save();

            // Handles categories
            if ($request->has('categories_ids')) {
                $shop->categories()->sync($request->input('categories_ids'));
            }

            // Handle Shop images
            if ($request->hasFile('new_images')) {
                foreach ($request->file('new_images') as $imageFile) {
                    // Create image record first to get the ID
                    $image = Image::create([
                        'shop_id' => $shop->id,
                        'original_name' => $imageFile->getClientOriginalName(),
                        'mime_type' => $imageFile->getMimeType()
                    ]);

                    // Use the image ID for the filename
                    $extension = $imageFile->getClientOriginalExtension();
                    $fileName = "image{$image->id}.{$extension}";
                    $directory = public_path("images/shops/{$shop->id}");
                    $imageFile->move($directory, $fileName);

                    // Update the image record with the file path
                    $image->update([
                        'file_path' => "images/shops/{$shop->id}/{$fileName}"
                    ]);
                }
            }

            DB::commit();
            return $this->sendResponse($shop, __('messages.shop_create_success'), 201);
        } catch (Exception $e) {
            DB::rollBack();
            Log::error('Error in ShopController@create: ' . $e->getMessage());
            return $this->sendError('Error creating shop', $e->getMessage(), 500);
        }
    }

    public function update($id, Request $request, $latitude = null, $longitude = null, )
    {
        Log::info('New shop data', [$request->all()]);

        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'description' => 'nullable',
            'address' => 'required|string',
            'latitude' => 'required',
            'longitude' => 'required',
            'state' => 'required|string|max:255',
            'city' => 'required|string|max:255',
            'zip' => 'required|string|max:10',
            'country' => 'required|string|max:255',
            'openingTime' => 'nullable|string|max:255',
            'phone' => 'required|string|max:100',
            'website' => 'nullable|string',
            'type_id' => 'required|exists:types,id',
            'categories_ids' => 'array|exists:categories,id',
            'new_images.*' => 'nullable|file|mimes:jpeg,png,jpg,gif,webp|max:2048',
            'deleted_images_ids.*' => 'nullable|string|exists:images,id'
        ]);

        if ($validator->fails()) {
            Log::error('Error in ShopController@update: ' . $validator->errors());
            return $this->sendError('Error validation', $validator->errors());
        }

        $shop = Shop::findOrFail($id);
        if ($shop->status === 1 && $shop->user_id !== null && auth()->id() !== $shop->user_id) {
            return $this->sendError('Only owner can update this shop.', __('auth.unauthorized'), 403);
        }

        DB::beginTransaction();
        try {


            $newShop = $request->only(['name', 'description', 'address', 'latitude', 'longitude', 'state', 'city', 'zip', 'country', 'openingTime', 'phone', 'website', 'type_id']);

            // updating with fields
            foreach ($newShop as $field => $value) {
                if ($value !== '' && $value !== null) {
                    $shop->$field = $value;
                }
            }

            $shop->updated_at = now();
            $shop->save();

            // Handles categories
            if ($request->has('categories_ids')) {
                $shop->categories()->sync($request->input('categories_ids'));
            }

            // Update users if provided
            if ($request->has('users')) {
                $shop->users()->sync($request->users);
            }

            // Handle deleted images
            if ($request->has('deleted_images_ids')) {
                $imagesToDelete = Image::where('shop_id', $shop->id)
                    ->whereIn('id', $request->input('deleted_images_ids'))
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

            // Handle Shop images
            if ($request->hasFile('new_images')) {
                foreach ($request->file('new_images') as $imageFile) {
                    // Create image record first to get the ID
                    $image = Image::create([
                        'shop_id' => $shop->id,
                        'original_name' => $imageFile->getClientOriginalName(),
                        'mime_type' => $imageFile->getMimeType()
                    ]);

                    // Use the image ID for the filename
                    $extension = $imageFile->getClientOriginalExtension();
                    $fileName = "image{$image->id}.{$extension}";
                    $directory = public_path("images/shops/{$shop->id}");
                    $imageFile->move($directory, $fileName);

                    // Update the image record with the file path
                    $image->update([
                        'file_path' => "images/shops/{$shop->id}/{$fileName}"
                    ]);
                }
            }

            DB::commit();
            if ($latitude !== null && $longitude !== null) {
                $newShop = Shop::withDistanceFrom($latitude, $longitude)
                    ->with(['images', 'categories', 'type', 'createdBy', 'products.images'])
                    ->findOrFail($id);
            } else {
                $newShop = Shop::with('users', 'images', 'type', 'products', 'categories', 'createdBy')->findOrFail($id);
            }
            return $this->sendResponse($newShop, __('messages.shop_update_success'), 200);
        } catch (Exception $e) {
            DB::rollBack();
            Log::error('Error in ShopController@update: ' . $e->getMessage());
            return $this->sendError('Error updating shop', $e->getMessage(), 500);
        }
    }

    /**
     * Publishes a shop (sets status to 1) to make it visible on frontend. Restricted to WordPress >=editors
     */
    public function publish($id)
    {
        try {
            DB::beginTransaction();

            $shop = Shop::findOrFail($id);

            // update DB
            $shop->status = 1;
            $shop->updated_at = now();
            $shop->save();


            DB::commit();
            // Notify the shop author
            if ($shop->createdBy) {
                $shop->createdBy->notifyShopApproved($shop->id, $shop->name);
            }
            return $this->sendResponse($shop, 'Shop Published Successfully', 200);
        } catch (Exception $e) {
            DB::rollBack();
            Log::error('Error in ShopController@publish: ' . $e->getMessage());
            return $this->sendError('Error deleting shop', $e->getMessage(), 500);
        }
    }

    /**
     * Deletes a shop from database and all its images from storage. Restricted to WordPress >=editors.
     * @param number|string $id shop ID.
     */
    public function delete_from_wordpress($id)
    {
        try {
            DB::beginTransaction();

            $shop = Shop::findOrFail($id);

            // Delete all associated image files
            foreach ($shop->images as $image) {
                $filePath = public_path($image->file_path);
                if (File::exists($filePath)) {
                    File::delete($filePath);
                }
            }

            // Delete the shop (will cascade delete image records)
            $shop->delete();

            // Delete the directory if it's empty
            $directoryPath = public_path("images/shops/{$shop->id}");
            if (File::exists($directoryPath) && count(File::files($directoryPath)) === 0) {
                File::deleteDirectory($directoryPath);
            }

            DB::commit();
            return $this->sendResponse(null, 'Shop Deleted Successfully', 204);
        } catch (Exception $e) {
            DB::rollBack();
            Log::error('Error in ShopController@delete: ' . $e->getMessage());
            return $this->sendError('Error deleting shop', $e->getMessage(), 500);
        }
    }

    public function delete($id, Request $request)
    {
        try {
            DB::beginTransaction();

            $shop = Shop::findOrFail($id);

            // only shop owners can delete
            $this->authorize('delete', $shop);

            // Delete all associated image files
            if ($shop->images) {
                foreach ($shop->images as $image) {
                    $filePath = public_path($image->file_path);
                    if (File::exists($filePath)) {
                        File::delete($filePath);
                    }
                }
            }
            // Delete the shop (will cascade delete image records)
            $shop->delete();

            // Delete the directory if it's empty
            $directoryPath = public_path("images/shops/{$shop->id}");
            if (File::exists($directoryPath) && count(File::files($directoryPath)) === 0) {
                File::deleteDirectory($directoryPath);
            }

            DB::commit();
            return $this->sendResponse(null, __('messages.shop_delete_success'), 200);
        } catch (AuthorizationException $e) {
            Log::error('Authorization error in ShopController@delete: ' . $e->getMessage());
            return $this->sendError('You do not have permission to perform this action.', $e->getMessage(), 403);
        } catch (Exception $e) {
            DB::rollBack();
            Log::error('Error in ShopController@delete: ' . $e->getMessage());
            return $this->sendError('Error deleting shop', $e->getMessage(), 500);
        }
    }

    public function claim($id, Request $request)
    {
        try {
            DB::beginTransaction();

            $shop = Shop::findOrFail($id);

            // only verified users can claim
            $this->authorize('claim', $shop);

            $user = $request->user();
            // update DB
            $shop->user_id = $user->id;
            $shop->updated_at = now();
            $shop->save();

            DB::commit();
            return $this->sendResponse($shop, __('messages.shop_claim_success'), 200);
        } catch (Exception $e) {
            DB::rollBack();
            Log::error('Error in ShopController@claim: ' . $e->getMessage());
            return $this->sendError('Error claiming shop', $e->getMessage(), 500);
        }
    }

    public function unclaim($id, Request $request)
    {
        try {
            DB::beginTransaction();

            $shop = Shop::findOrFail($id);

            // only owners can claim
            $this->authorize('unclaim', $shop);

            // update DB
            $shop->user_id = null;
            $shop->updated_at = now();
            $shop->save();

            DB::commit();
            return $this->sendResponse($shop, __('messages.shop_unclaim_success'), 200);
        } catch (Exception $e) {
            DB::rollBack();
            Log::error('Error in ShopController@unclaim: ' . $e->getMessage());
            return $this->sendError('Error unclaiming shop', $e->getMessage(), 500);
        }
    }
}
