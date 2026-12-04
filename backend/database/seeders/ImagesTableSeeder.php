<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;

class ImagesTableSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Clear existing data
        DB::table('images')->truncate();

        // seeding images from SQL Server without filepath and imageName
        $path = database_path('seeders/sql/images.sql');
        if (!is_file($path)) {
            $this->command->warn('Images: images.sql not found (private dump), skipped.');
            return;
        }
        DB::unprepared(file_get_contents($path));
        $this->command->info('Images table seeded!');

        // Updating existing records with file path, original name, and mime type
        $imageFiles = File::files(public_path('images'));

        foreach ($imageFiles as $file) {
            $filename = $file->getFilename();
            preg_match('/image_(\d+)\./', $filename, $matches);

            if (isset($matches[1])) {
                $imageId = $matches[1];

                DB::table('images')
                    ->where('id', $imageId)
                    ->update([
                        'file_path' => 'images/' . $filename,
                        'original_name' => $filename,
                        'mime_type' => File::mimeType($file->getPathname()),
                        'updated_at' => now(),
                    ]);
            }
        }

        $this->command->info('Image records updated with file information!');
    }
}
