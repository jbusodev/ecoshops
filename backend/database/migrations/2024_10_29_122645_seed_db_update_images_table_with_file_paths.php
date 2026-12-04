<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // First, add the new columns
        Schema::table('images', function (Blueprint $table) {
            $table->string('file_path')->after('id')->default('images/default-shop.svg');
            $table->string('original_name')->default('default-shop.svg')->after('file_path');
            $table->renameColumn('contentType', 'mime_type');
        });

        Artisan::call('db:seed');

        // Then sync the data
        $this->syncImagesData();
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('images', function (Blueprint $table) {
            $table->dropColumn(['file_path', 'original_name']);
            $table->renameColumn('mime_type', 'contentType');
        });
    }

    private function syncImagesData(): void
    {
        $imageTypes = [
            'shops' => 'shop_id',
            'products' => 'product_id',
            'categories' => 'category_id'
        ];

        $publicPath = public_path('images');

        foreach ($imageTypes as $type => $idColumn) {
            $typePath = $publicPath . '/' . $type;

            // Skip if directory doesn't exist
            if (!file_exists($typePath)) {
                continue;
            }

            // Get all directories in this type folder
            $directories = glob($typePath . '/*', GLOB_ONLYDIR);

            foreach ($directories as $directory) {
                $entityId = basename($directory);
                $files = glob($directory . '/*{.png,.jpg,.bmp,.gif}', GLOB_BRACE);

                foreach ($files as $file) {
                    $filename = basename($file);
                    $imageId = $this->extractImageId($filename);

                    if (!$imageId) {
                        continue;
                    }

                    // Convert absolute path to relative path from public directory
                    $relativePath = str_replace(public_path() . '/', '', $file);

                    // Get mime type using finfo
                    $finfo = finfo_open(FILEINFO_MIME_TYPE);
                    $mimeType = finfo_file($finfo, $file);
                    finfo_close($finfo);

                    // Find records that match both the ID and the specific foreign key
                    DB::table('images')->updateOrInsert(
                        [
                            'id' => $imageId,
                            $idColumn => $entityId
                        ],
                        [
                            'file_path' => $relativePath,
                            'original_name' => $filename,
                            'mime_type' => $mimeType
                        ]
                    );
                }
            }
        }
    }

    private function extractImageId($filename): ?int
    {
        if (preg_match('/image(\d+)\.(png|jpg|bmp|gif)$/i', $filename, $matches)) {
            return (int) $matches[1];
        }
        return null;
    }
};
