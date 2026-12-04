<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

class UpdateProductPriceColumn extends Migration
{
    public function up()
    {
        // Step 1: Add new columns for min and max prices
        Schema::table('products', function (Blueprint $table) {
            $table->float('price_min', 10, 2)->nullable()->after('price');
            $table->float('price_max', 10, 2)->nullable()->after('price_min');
        });

        Schema::dropIfExists('price_migration_logs');
        // Step 2: Create a log table for failed conversions
        Schema::create('price_migration_logs', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('product_id');
            $table->string('original_price')->nullable();
            $table->text('error_message');
            $table->timestamps();
        });

        try {
            // Step 3: Process each record
            DB::table('products')->orderBy('id')->chunk(1000, function ($products) {
                foreach ($products as $product) {
                    try {
                        $priceRange = $this->parsePriceRange($product->price);

                        if ($priceRange !== false) {
                            DB::table('products')
                                ->where('id', $product->id)
                                ->update([
                                    'price_min' => $priceRange['min'],
                                    'price_max' => $priceRange['max']
                                ]);
                        } else {
                            // Log failed conversion
                            DB::table('price_migration_logs')->updateOrInsert([
                                'product_id' => $product->id,
                                'original_price' => $product->price,
                                'error_message' => 'Invalid price format',
                                'created_at' => now(),
                                'updated_at' => now()
                            ]);
                        }
                    } catch (\Exception $e) {
                        // Log any other errors
                        DB::table('price_migration_logs')->updateOrInsert([
                            'product_id' => $product->id,
                            'original_price' => $product->price,
                            'error_message' => $e->getMessage(),
                            'created_at' => now(),
                            'updated_at' => now()
                        ]);
                    }
                }
            });

            // Step 4: Rename original price column
            Schema::table('products', function (Blueprint $table) {
                $table->renameColumn('price', 'price_original');
            });
        } catch (\Exception $e) {
            throw new \Exception('Migration failed: ' . $e->getMessage());
        }
    }

    public function down()
    {
        Schema::table('products', function (Blueprint $table) {
            $table->renameColumn('price_original', 'price');
            $table->dropColumn(['price_min', 'price_max']);
        });

        Schema::dropIfExists('price_migration_logs');
    }

    private function parsePriceRange($priceString)
    {
        // If the price string is null, return null
        if ($priceString === null) {
            return ['min' => null, 'max' => null];
        }

        // replace 'et' by '-'
        $priceString = preg_replace(['/(et)/'], '-', $priceString);

        // remove all chars, accent chars, spaces, trailing dashes and dots
        $priceString = trim(preg_replace(['/[a-zà\/ ]+/i', '/[-.]+$/'], '', $priceString));

        // If the string becomes empty after cleaning, return null
        if (empty($priceString)) {
            return ['min' => null, 'max' => null];
        }

        // replace multiple occurences of comma or dots by 1 dots
        $priceString = preg_replace('/[.,]+/', '.', $priceString);

        // Check for price range (e.g., "10-20")
        if (preg_match('/^([\d.]+)\s*-\s*([\d.]+)$/', $priceString, $matches)) {
            $min = $this->sanitizeNumericPrice($matches[1]);
            $max = $this->sanitizeNumericPrice($matches[2]);

            return ($min !== false && $max !== false)
                ? ['min' => min($min, $max), 'max' => max($min, $max)]
                : ['min' => null, 'max' => null];
        }

        // Handle single price
        $cleanPrice = $this->sanitizeNumericPrice($priceString);


        return $cleanPrice !== false
            ? ['min' => $cleanPrice, 'max' => $cleanPrice]
            : ['min' => null, 'max' => null];
    }

    private function sanitizeNumericPrice($price)
    {
        // Remove commas and ensure it's a valid number
        $price = str_replace(',', '', $price);

        // Handle percentage or non-numeric inputs
        if (!is_numeric($price) || strpos($price, '%') !== false) {
            return false;
        }

        return (float) $price;
    }
}
