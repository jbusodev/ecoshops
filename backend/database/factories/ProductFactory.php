<?php

namespace Database\Factories;

use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Product>
 */
class ProductFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => $this->faker->randomElement(['Carotte', 'Lait', 'Viande hachée', 'Pommes de terre', 'Oeufs']),
            'unit' => $this->faker->randomElement(['kg', 'l', 'pce']),
            'description' => $this->faker->sentence(5),
            'price_min' => $this->faker->randomFloat(2, 1, 100),
            'available' => $this->faker->randomNumber(1, 0)
        ];
    }

    /**
     * Indicate the model's shop.
     * 
     * @param integer $shopId
     */
    public function belongsToShop($shopId)
    {
        return $this->state(function (array $attributes) use ($shopId) {

            return [
                'shop_id' => $shopId,
            ];
        });
    }
}
