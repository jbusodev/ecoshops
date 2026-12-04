<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\User;
use App\Models\Shop;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\DB;

class ShopCRUDTest extends TestCase
{
    use DatabaseTransactions;

    /**
     * Test creating unclaimed shop (default behaviour).
     *
     * @return void
     */
    public function test_user_can_create_unclaimed_shop()
    {
        // Create a user
        $user = User::factory()->create();
        // Test creating a shop
        $response = $this->actingAs($user)->postJson('/api/shops', [
            'name' => 'Laravel Shop',
            'address' => 'Rue des champs 12',
            'description' => 'This is a test shop',
            'latitude' => 40.730610,
            'longitude' => -73.935242,
            'state' => 'NE',
            'city' => 'Cernier',
            'zip' => '2053',
            'country' => 'Suisse',
            "type_id" => 1,
        ]);
        $response->assertStatus(201);
        $this->assertDatabaseHas('shops', ['name' => 'Laravel Shop']);
    }

    /**
     * Test visitor updates an unclaimed shop.
     *
     * @return void
     */
    public function test_user_can_update_unclaimed_shop()
    {
        // Create a user
        $user = User::factory()->verified()->create();
        // Create a shop
        $shop = Shop::factory()->create();

        // Test updating a shop
        $response = $this->actingAs($user)->patchJson("/api/shops/{$shop->id}", [
            'name' => 'A brand new shop',
            'address' => $shop->address,
            'latitude' => $shop->latitude,
            'longitude' => $shop->longitude,
            'state' => $shop->state,
            'city' => $shop->city,
            'zip' => $shop->zip,
            'country' => $shop->country,
            'type_id' => $shop->type_id
        ]);

        if ($response->status() !== 200) {
            dd('user_can_update_unclaimed_test', $response->content(), $response->status());
        }

        $response->assertStatus(200);
        $this->assertDatabaseHas('shops', ['name' => 'A brand new shop']);
    }

    // public function test_wp_editor_can_delete_unclaimed_shop()
    // {
    //     // Fetch existing user in WP
    //     $wpUser = DB::table('wp_users')
    //         ->join('wp_usermeta', 'wp_users.ID', '=', 'wp_usermeta.user_id')
    //         ->where('wp_usermeta.meta_key', 'wp_user_level')
    //         ->where('wp_usermeta.meta_value', '>=', 7) // Ensure they are at least an editor
    //         ->select('wp_users.ID', 'wp_users.user_login')
    //         ->first();

    //     if (!$wpUser) {
    //         $this->markTestSkipped('No existing WordPress editor found in the database.');
    //     }

    //     // Create a shop
    //     $shop = Shop::factory()->create();

    //     // Generate a valid WordPressAuth token
    //     $token = $this->generateWordPressToken($wpUser->ID);

    //     // Make the request with the token
    //     $response = $this->withHeaders([
    //         'Authorization' => 'Bearer ' . $token,
    //     ])->deleteJson("/api/shops/{$shop->id}");

    //     if ($response->status() !== 204) {
    //         dd($response->content(), $response->status());
    //     }

    //     $response->assertStatus(204);
    //     $this->assertDatabaseMissing('shops', ['id' => $shop->id]);
    // }

    /**
     * Generate a valid WordPress authentication token
     */
    private function generateWordPressToken(int $userId): string
    {
        $secretKey = config('wordpress.api_secret');
        $payload = [
            'user_id' => $userId,
            'timestamp' => time(),
        ];

        $tokenString = base64_encode(json_encode($payload));
        $signature = hash_hmac('sha256', $tokenString, $secretKey);

        return $tokenString . '.' . $signature;
    }

    // BELOW TESTS TO CLAIM SHOP and UD on claimed shops - UPDATE ShopController to account for scenarios

    /**
     * Test visitor updates an claimed shop.
     *
     * @return void
     */
    public function test_user_cant_update_claimed_shop()
    {
        $owner = User::factory()->verified()->create();
        $visitor = User::factory()->verified()->create();
        // Create a shop and claim it
        $shop = Shop::factory()->claimed($owner->id)->create();

        // Assert that shop is indeed claimed
        $this->assertDatabaseHas('shops', [
            'id' => $shop->id,
            'user_id' => $owner->id,
            'status' => 1,
        ]);

        // Create a token for the user
        $token = $visitor->createToken('test-token')->plainTextToken;
        $shopArray = $shop->toArray();
        $shopArray['name'] = 'Updated Test Shop';
        // Make the request with the token
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->patchJson("/api/shops/{$shop->id}", $shopArray);

        // Test updating a shop

        if ($response->status() !== 403) {
            dd($response->content(), $response->status());
        }

        $response->assertStatus(403);
        $this->assertDatabaseMissing('shops', ['name' => 'Updated Test Shop']);
    }

    /**
     * Test owner can delete unclaimed shop. Only for Wordpress maintainers on WordPress.
     *
     * @return void
     */
    public function test_user_cant_delete_claimed_shop()
    {
        // Create users
        $user = User::factory()->verified()->create();
        $owner = User::factory()->verified()->create();
        // Create a shop
        $shop = Shop::factory()->claimed($owner->id)->create();

        // Create a token for the user
        $token = $user->createToken('test-token')->plainTextToken;
        // Make the request as non-owner
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->deleteJson("/api/shops/{$shop->id}");

        if ($response->status() !== 403) {
            dd($response->status());
        }
        $response->assertStatus(403);
        $this->assertDatabaseHas('shops', ['id' => $shop->id]);
    }

    /**
     * Test owner updates an their claimed shop.
     *
     * @return void
     */
    public function test_owner_can_update_claimed_shop()
    {
        $owner = User::factory()->verified()->create();
        // Create a shop and claim it
        $shop = Shop::factory()->claimed($owner->id)->create();

        // Assert that shop is indeed claimed
        $this->assertDatabaseHas('shops', [
            'id' => $shop->id,
            'user_id' => $owner->id,
            'status' => 1,
        ]);

        // Create a token for the user
        $token = $owner->createToken('test-token')->plainTextToken;

        $shopArray = $shop->only($shop->getFillable());
        $shopArray['name'] = 'Updated Test Shop';

        // Make the request with the token
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->patchJson("/api/shops/{$shop->id}", $shopArray);

        if ($response->status() !== 200) {
            dd($response->content(), $response->status());
        }
        $response->assertStatus(200);
        $this->assertDatabaseHas('shops', ['name' => 'Updated Test Shop']);
    }

    /**
     * Test owner can delete unclaimed shop. Only for Wordpress maintainers on WordPress.
     *
     * @return void
     */
    public function test_owner_can_delete_claimed_shop()
    {
        // Create a user
        $user = User::factory()->verified()->create();
        // Create a shop
        $shop = Shop::factory()->claimed($user->id)->create();

        // Create a token for the user
        $token = $user->createToken('test-token')->plainTextToken;
        // Make the request with the token
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->deleteJson("/api/shops/{$shop->id}");

        if ($response->status() !== 204) {
            dd($response->content(), $response->status());
        }
        $response->assertStatus(204);
        $this->assertDatabaseMissing('shops', ['id' => $shop->id]);
    }
}
