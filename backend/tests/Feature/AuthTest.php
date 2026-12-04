<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Foundation\Testing\WithFaker;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AuthTest extends TestCase
{
    use DatabaseTransactions, WithFaker;

    protected function setUp(): void
    {
        parent::setUp();
        app()->setLocale('fr');
        // Ensure the custom hasher is registered
        // DB::setDefaultConnection('testing');
    }

    /**
     * Test registration.
     *
     * @return void
     */
    public function test_user_can_register()
    {
        $response = $this->withHeaders([
            'Accept-Language' => 'fr'
        ])->postJson('/api/auth/register', [
            'politeness' => 'N/A',
            'firstname' => 'Billy',
            'lastname' => 'Bob',
            'email' => 'test@example.com',
            'phone' => '+41790010203',
            'password' => 'Secret_123',
            'password_confirmation' => 'Secret_123',
            'locale' => 'fr'
        ]);


        $response->assertStatus(201);
        $this->assertDatabaseHas('users', [
            'email' => 'test@example.com'
        ]);
    }

    /**
     * Test login with valid credentials.
     *
     * @return void
     */
    public function test_user_can_login_api()
    {
        $newPassword = $this->faker->password(8);
        $user = User::factory()->create([
            'email' => 'test@example.com',
            'password' => Hash::make($newPassword),
        ]);

        $response = $this->withHeaders([
            'Accept-Language' => 'fr'
        ])->postJson('/api/auth/login', [
            'email' => $user->email,
            'password' => $newPassword,
        ]);

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                'access_token',
                'refresh_token',
                    'user'
                ],
            ]);;
    }

    public function test_user_can_login_web()
    {
        $newPassword = $this->faker->password(8);
        $user = User::factory()->create([
            'email' => 'test@example.com',
            'password' => Hash::make($newPassword),
        ]);

        $response = $this->withHeaders([
            'Accept-Language' => 'fr'
        ])->postJson('/web/auth/login', [
            'email' => $user->email,
            'password' => $newPassword,
            'remember' => true,
        ]);

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    'user'
                ],
            ]);
    }

    /**
     * Test logout with a valid token.
     *
     * @return void
     */
    public function test_user_can_logout()
    {
        // Create a user and log them in to get a token
        $user = User::factory()->create();
        $token = $user->createToken('TestToken')->plainTextToken;

        $response = $this->withHeaders([
            'Authorization' => "Bearer $token",
        ])->postJson('/api/auth/logout');

        $response->assertStatus(204);
    }

    /**
     * Test delete user profile a valid token.
     *
     * @return void
     */
    public function test_user_can_delete_account()
    {
        // Create a user and log them in to get a token
        $user = User::factory()->create();

        // Create a token for the user
        $token = $user->createToken('test-token')->plainTextToken;
        // Make the request with the token
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
        ])->deleteJson("/api/profile/delete");

        if ($response->status() !== 204) {
            dd($response->content(), $response->status());
        }

        $response->assertStatus(204);
        $this->assertDatabaseMissing('users', ['id' => $user->id]);
    }
}
