<?php

namespace Database\Factories;

use App\Models\Shop;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Shop>
 */
class ShopFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => $this->faker->company(),
            'address' => $this->faker->address(),
            'description' => $this->faker->realText(40),
            'latitude' => $this->faker->latitude(),
            'longitude' => $this->faker->longitude(),
            'state' => $this->faker->streetAddress(),
            'zip' => $this->faker->postcode(),
            'city' => $this->faker->city(),
            'country' => $this->faker->country(),
            'type_id' => $this->faker->numberBetween(1, 2),
        ];
    }

    /**
     * Indicate that the model's state should be unclaimed (default behaviour on creation).
     */
    public function unclaimed()
    {
        return $this->state(function (array $attributes) {
            return [
                'user_id' => null,
                'status' => 0
            ];
        });
    }

    /**
     * Indicate that the model's state should be claimed.
     * 
     * @param integer $userId
     */
    public function claimed($userId)
    {
        return $this->state(function (array $attributes) use ($userId) {

            return [
                'user_id' => $userId,
                'status' => 1,
            ];
        })->afterCreating(function (Shop $shop) use ($userId) {
            // Attach the claiming user to the pivot table
            $shop->users()->attach($shop->$userId);
        });
    }
}
