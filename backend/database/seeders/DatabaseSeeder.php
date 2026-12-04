<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

use Database\Seeders\TypesSeeder;
use Database\Seeders\CategoriesSeeder;
use Illuminate\Support\Facades\DB;


class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     *
     * @return void
     */
    public function run()
    {
        // \App\Models\User::factory(10)->create();

        $this->call([
            TypesSeeder::class,
            CategoriesSeeder::class
        ]);

        // Data dumps are private (real users and businesses) and are not part of the public
        // repository: each one is imported only when present in database/seeders/sql/.
        $dumps = [
            'users.sql' => 'Users',
            'shops.sql' => 'Shops',
            'shop_user.sql' => 'Shop/user pivot',
            'category_shop.sql' => 'Category/shop pivot',
            'products.sql' => 'Products',
        ];
        foreach ($dumps as $file => $label) {
            $path = database_path('seeders/sql/' . $file);
            if (!is_file($path)) {
                $this->command->warn("$label: $file not found, skipped.");
                continue;
            }
            DB::unprepared(file_get_contents($path));
            $this->command->info("$label table seeded!");
        }

        $this->call([
            ImagesTableSeeder::class
        ]);
    }
}
