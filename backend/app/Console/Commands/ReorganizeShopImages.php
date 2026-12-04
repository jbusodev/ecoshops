<?php

namespace App\Console\Commands;

use App\Models\Image;
use App\Models\Shop;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\DB;
use Exception;

class ReorganizeShopImages extends Command
{
    protected $signature = 'images:reorganize-shops {--dry-run : Run without making actual changes}';
    protected $description = 'Reorganize images into shop-specific folders';

    public function handle()
    {
        $this->info('Starting image reorganization...');

        $isDryRun = $this->option('dry-run');
        if ($isDryRun) {
            $this->warn('Running in dry-run mode - no changes will be made');
        }

        try {
            // Get all images grouped by shop
            $images = Image::whereNotNull('shop_id')
                ->with('shop')
                ->get();

            $bar = $this->output->createProgressBar(count($images));
            $errors = [];
            $moved = 0;
            $skipped = 0;

            DB::beginTransaction();

            foreach ($images as $image) {
                $bar->advance();

                if (!$image->shop) {
                    $errors[] = "Image {$image->id}: No associated shop found";
                    continue;
                }

                $currentPath = public_path($image->file_path);
                if (!File::exists($currentPath)) {
                    $errors[] = "Image {$image->id}: File not found at {$currentPath}";
                    continue;
                }

                // Create new directory structure
                $newDir = public_path("images/shops/{$image->shop_id}");
                $extension = pathinfo($currentPath, PATHINFO_EXTENSION);
                $newPath = "{$newDir}/image{$image->id}.{$extension}";
                $newRelativePath = "images/shops/{$image->shop_id}/image{$image->id}.{$extension}";

                if (!$isDryRun) {
                    // Create directory if it doesn't exist
                    if (!File::exists($newDir)) {
                        File::makeDirectory($newDir, 0755, true);
                    }

                    // Move file
                    if (File::move($currentPath, $newPath)) {
                        $image->file_path = $newRelativePath;
                        $image->save();
                        $moved++;
                    } else {
                        $errors[] = "Image {$image->id}: Failed to move file";
                        $skipped++;
                    }
                } else {
                    $this->info("Would move {$currentPath} to {$newPath}");
                    $moved++;
                }
            }

            if (!$isDryRun) {
                DB::commit();
            }

            $bar->finish();
            $this->newLine(2);

            // Report results
            $this->info("Completed image reorganization:");
            $this->info("- Files processed: " . count($images));
            $this->info("- Files " . ($isDryRun ? "would be " : "") . "moved: {$moved}");
            $this->info("- Files skipped: {$skipped}");

            if (count($errors) > 0) {
                $this->warn("Errors encountered:");
                foreach ($errors as $error) {
                    $this->error("  - {$error}");
                }
            }
        } catch (Exception $e) {
            DB::rollBack();
            $this->error("Fatal error: " . $e->getMessage());
            return 1;
        }

        return 0;
    }
}
