<?php

namespace App\Console\Commands;

use App\Models\Image;
use App\Models\Product;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\DB;
use Exception;

class ReorganizeProductImages extends Command
{
    protected $signature = 'images:reorganize-products {--dry-run : Run without making actual changes} {--with-shops : Organize by shop/product hierarchy}';
    protected $description = 'Reorganize product images into product-specific folders';

    public function handle()
    {
        $this->info('Starting product image reorganization...');

        $isDryRun = $this->option('dry-run');
        $withShops = $this->option('with-shops');

        if ($isDryRun) {
            $this->warn('Running in dry-run mode - no changes will be made');
        }

        if ($withShops) {
            $this->info('Using shop/product hierarchy for organization');
        }

        try {
            // Get all images grouped by product
            $images = Image::whereNotNull('product_id')
                ->with(['product', 'product.shop'])
                ->get();

            $bar = $this->output->createProgressBar(count($images));
            $errors = [];
            $moved = 0;
            $skipped = 0;

            DB::beginTransaction();

            foreach ($images as $image) {
                $bar->advance();

                if (!$image->product) {
                    $errors[] = "Image {$image->id}: No associated product found";
                    continue;
                }

                $currentPath = public_path($image->file_path);
                if (!File::exists($currentPath)) {
                    $errors[] = "Image {$image->id}: File not found at {$currentPath}";
                    continue;
                }

                // Determine new directory structure
                if ($withShops && $image->product->shop) {
                    $newDir = public_path("images/shops/{$image->product->shop_id}/products/{$image->product_id}");
                    $newRelativePath = "images/shops/{$image->product->shop_id}/products/{$image->product_id}";
                } else {
                    $newDir = public_path("images/products/{$image->product_id}");
                    $newRelativePath = "images/products/{$image->product_id}";
                }

                $extension = pathinfo($currentPath, PATHINFO_EXTENSION);
                $newPath = "{$newDir}/image{$image->id}.{$extension}";
                $newRelativePath = "{$newRelativePath}/image{$image->id}.{$extension}";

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
            $this->info("Completed product image reorganization:");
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
