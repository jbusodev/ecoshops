<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Password;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class PasswordValidationTest extends TestCase
{
    use DatabaseTransactions;

    protected $user;
    protected $token;

    protected function setUp(): void
    {
        parent::setUp();

        // Create a test user
        $this->user = User::factory()->verified()->create();

        // Generate a valid password reset token for this user
        $this->token = Password::createToken($this->user);
    }

    /** @test */
    public function password_must_be_at_least_eight_characters()
    {
        $response = $this->postJson('/api/password/reset', [
            'email' => $this->user->email,
            'token' => $this->token,
            'password' => 'short',
            'password_confirmation' => 'short',
        ]);

        $response->assertStatus(422)
            ->assertJsonStructure([
                'messages' => [
                    'password'
                ]
            ]);
    }

    /** @test */
    public function password_must_include_uppercase_letter()
    {
        $response = $this->postJson('/api/password/reset', [
            'email' => $this->user->email,
            'token' => $this->token,
            'password' => 'alllowercaseletters1!',
            'password_confirmation' => 'alllowercaseletters1!',
        ]);

        $response->assertStatus(422)
            ->assertJsonStructure([
                'messages' => [
                    'password'
                ]
            ]);
    }

    /** @test */
    public function password_must_include_a_number()
    {
        $response = $this->postJson('/api/password/reset', [
            'email' => $this->user->email,
            'token' => $this->token,
            'password' => 'NoNumbers!',
            'password_confirmation' => 'NoNumbers!',
        ]);

        $response->assertStatus(422)
            ->assertJsonStructure([
                'messages' => [
                    'password'
                ]
            ]);
    }

    /** @test */
    public function password_must_include_a_special_character()
    {
        $response = $this->postJson('/api/password/reset', [
            'email' => $this->user->email,
            'token' => $this->token,
            'password' => 'NoSpecialChar1',
            'password_confirmation' => 'NoSpecialChar1',
        ]);

        $response->assertStatus(422)
            ->assertJsonStructure([
                'messages' => [
                    'password'
                ]
            ]);
    }

    /** @test */
    public function valid_password_passes_validation()
    {
        $response = $this->postJson('/api/password/reset', [
            'email' => $this->user->email,
            'token' => $this->token,
            'password' => 'ValidPass1!',
            'password_confirmation' => 'ValidPass1!',
        ]);

        $response->assertStatus(200);
    }
}
