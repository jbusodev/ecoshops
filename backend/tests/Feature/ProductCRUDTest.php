<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\User;
use App\Models\Product;
use App\Models\Shop;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Foundation\Testing\WithFaker;

class ProductCRUDTest extends TestCase
{
    use DatabaseTransactions, WithFaker;

    /**
     * Test visitor creating product for unclaimed shop.
     *
     * @return void
     */
    public function test_visitor_cant_add_product_to_shop()
    {
        // Create a user
        $user = User::factory()->create();
        $shop = Shop::factory()->create();
        // Test adding a product to unclaimed shop
        $response = $this->actingAs($user)->postJson('/api/products', [
            'name' => 'Carotte',
            'description' => 'Légume orange',
            'price_min' => 3.00,
            'shop_id' => $shop->id
        ]);
        $response->assertStatus(403)
            ->assertJson([
                "message" => "Only verified users can edit products."
            ]);
    }

    // /**
    //  * Test verified user add products to unclaimed shop (default behaviour).
    //  *
    //  * @return void
    //  */
    // public function test_verified_user_can_add_products_to_shop()
    // {
    //     // Create a user
    //     $user = User::factory()->verified()->create();
    //     $shop = Shop::factory()->create();
    //     // Test adding a product to unclaimed shop
    //     $response = $this->actingAs($user)->postJson('/api/products', [
    //         'name' => 'Carotte',
    //         'description' => 'Légume orange',
    //         'price_min' => 3.00,
    //         'shop_id' => $shop->id
    //     ]);
    //     $response->assertStatus(201)
    //         ->assertJson([
    //             "message" => "Product Added Successfully."
    //         ]);
    //     $this->assertDatabaseHas('products', [
    //         'name' => 'Carotte',
    //         'shop_id' => $shop->id
    //     ]);
    // }

    // /**
    //  * Test verified user add products to claimed shop.
    //  *
    //  * @return void
    //  */
    // public function test_verified_user_cant_add_products_to_claimed_shop()
    // {
    //     // Create a user
    //     $user = User::factory()->verified()->create();
    //     $owner = User::factory()->verified()->create();
    //     $shop = Shop::factory()->claimed($owner->id)->create();
    //     // Test adding a product to unclaimed shop
    //     $response = $this->actingAs($user)->postJson('/api/products', [
    //         'name' => 'Carotte',
    //         'description' => 'Légume orange',
    //         'price_min' => 3.00,
    //         'shop_id' => $shop->id
    //     ]);
    //     $response->assertStatus(403)
    //         ->assertJson([
    //             "message" => "You do not have permission to perform this action."
    //         ]);
    // }

    // public function test_owner_can_add_products_to_their_shop()
    // {
    //     // Create a user
    //     $user = User::factory()->verified()->create();
    //     $owner = User::factory()->verified()->create();
    //     $shop = Shop::factory()->claimed($owner->id)->create();
    //     // Test adding a product to unclaimed shop
    //     $response = $this->actingAs($owner)->postJson('/api/products', [
    //         'name' => 'Carotte',
    //         'description' => 'Légume orange',
    //         'price_min' => 3.00,
    //         'shop_id' => $shop->id
    //     ]);
    //     $response->assertStatus(201)
    //         ->assertJson([
    //             "message" => "Product Added Successfully."
    //         ]);
    //     $this->assertDatabaseHas('products', [
    //         'name' => 'Carotte',
    //         'shop_id' => $shop->id
    //     ]);
    // }

    public function test_verified_cant_update_products_claimed_shop()
    {
        // Create a user
        $user = User::factory()->verified()->create();
        $owner = User::factory()->verified()->create();
        $shop = Shop::factory()->claimed($owner->id)->create();
        // Test adding a product to claimed shop
        $product = Product::factory()->belongsToShop($shop->id)->create(); // add product to claimed shop

        $response = $this->actingAs($user)->patchJson("/api/products/{$product->id}", [
            'name' => 'Betrave',
        ]);
        $response->assertStatus(403)
            ->assertJson([
                "message" => "Only the owner can edit this shop."
            ]);
        $this->assertDatabaseMissing('products', [
            'name' => 'Betrave',
            'shop_id' => $shop->id
        ]);
    }

    public function test_owner_can_update_products_claimed_shop()
    {
        // Create a user
        $user = User::factory()->verified()->create();
        $owner = User::factory()->verified()->create();
        $shop = Shop::factory()->claimed($owner->id)->create();
        // Test adding a product to claimed shop
        $product = Product::factory()->belongsToShop($shop->id)->create(); // add product to claimed shop

        $response = $this->actingAs($owner)->patchJson("/api/products/{$product->id}", [
            'name' => 'Betrave',
        ]);
        $response->assertStatus(200)
            ->assertJson([
                "message" => "Product Updated Successfully."
            ]);
        $this->assertDatabaseHas('products', [
            'name' => 'Betrave',
            'shop_id' => $shop->id
        ]);
    }

    // /**
    //  * Test user can delete unclaimed shop. Only for Wordpress maintainers on WordPress.
    //  *
    //  * @return void
    //  */
    // public function test_maintainer_can_delete_unclaimed_shop()
    // {
    //     // Create a user
    //     $user = User::factory()->verified()->create();
    //     // Create a shop
    //     $shop = Shop::factory()->create();
    //     $product = Product::factory()->belongsToShop($shop->id)->create(); // add product to claimed shop

    //     // Test deleting a shop
    //     $response = $this->actingAs($user)->deleteJson("/api/products/{$product->id}");
    //     $response->assertStatus(204);
    //     $this->assertDatabaseMissing('products', ['id' => $product->id]);
    // }
}
