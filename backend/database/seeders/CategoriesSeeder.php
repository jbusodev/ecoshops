<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;


class CategoriesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        DB::table('categories')->insert([
            'name' => "Fruits & légumes",
            'imgName' => "vegetable.png",
        ]);

        DB::table('categories')->insert([
            'name' => "Produits laitiers, oeuf, ...",
            'imgName' => "dairy-products.png",
        ]);

        DB::table('categories')->insert([
            'name' => "Viandes et poissons",
            'imgName' => "protein.png",
        ]);

        DB::table('categories')->insert([
            'name' => "Boissons",
            'imgName' => "alcohol.png",
        ]);

        DB::table('categories')->insert([
            'name' => "Epicerie",
            'imgName' => "groceries.png",
        ]);


        DB::table('categories')->insert([
            'name' => "Fleures, plantes, ...",
            'imgName' => "plants.png",
        ]);


        DB::table('categories')->insert([
            'name' => "Soins du corps et bien-être",
            'imgName' => "health.png",
        ]);

        DB::table('categories')->insert([
            'name' => "Artisanat",
            'imgName' => "craftsmanship.png",
        ]);

        DB::table('categories')->insert([
            'name' => "Deuxième main",
            'imgName' => "peer-to-peer.png",
        ]);
    }
}
