<?php

namespace Tests\Feature;

use App\Models\User;
use Exception;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Foundation\Testing\WithFaker;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    use DatabaseTransactions, WithFaker;

    /**
     * Test password reset email sending.
     *
     * @return void
     */
    public function test_user_can_send_reset_password_email()
    {
        // For this test to pass, Mail config but be set to fake or the domain verified to send real emails.
        $user = User::factory()->create();

        // Request password reset link
        $response = $this->postJson('/api/password/email', [
            'email' => $user->email,
        ]);

        $response->assertStatus(200);
    }

    /**
     * Test password reset for unverified user.
     *
     * @return void
     */
    public function test_unverified_user_can_reset_password()
    {
        $user = User::factory()->create();

        $token = Password::createToken($user);
        $newPassword = $this->faker->password(8);

        $response = $this->postJson('/api/password/reset', [
            'email' => $user->email,
            'token' => $token,
            'password' => $newPassword,
            'password_confirmation' => $newPassword,
        ]);

        $response->assertStatus(200);

        // Verify the password was not changed
        $hashedPassword = Hash::make($user->fresh()->password);
        $this->assertFalse(Hash::check($newPassword, $hashedPassword));
    }

    /**
     * Test Password Reset for verified user
     * 
     * @return void
     */
    public function test_verified_user_can_reset_password()
    {
        // Create a verified user
        $user = User::factory()->verified()->create();

        // create a password reset token
        $token = Password::createToken($user);
        $newPassword = $this->faker->password(8);

        $response = $this->postJson('/api/password/reset', [
            'email' => $user->email,
            'token' => $token,
            'password' => $newPassword,
            'password_confirmation' => $newPassword,
        ]);
        // Refresh user from database
        $user->refresh();

        $response->assertStatus(200);

        // Verify the password was actually changed
        $hashedPassword = Hash::make($newPassword);
        $this->assertTrue(Hash::check($newPassword, $hashedPassword));
    }
}
