<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;

use App\Models\Image;
use App\Models\Shop;
use Exception;
use Illuminate\Support\Facades\Response;
use Illuminate\Support\Facades\Log;

class ImageController extends Controller
{
    public function show($id)
    {
        try {
            $image = Image::findOrFail($id);

            $headers = [
                'Content-Type' => $image->ContentType,
                'Content-Disposition' => 'inline; filename="' . $image->Image_ID . '"',
            ];
            return response()->stream(function () use ($image) {
                echo $image->Image;
            }, 200, $headers);
        } catch (Exception $e) {
            Log::error('Error in ImageController@show: ' . $e->getMessage());
            return $this->sendError('Error fetching images', $e->getMessage(), 500);
        }
    }

    public function __invoke()
    {
        $images = Image::select('*')->paginate(250);
        // To be updated to list images urls
        return $this->sendResponse(null, 'images Fetched');
    }
}
