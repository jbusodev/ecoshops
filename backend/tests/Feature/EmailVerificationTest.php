<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\URL;
use Tests\TestCase;

class EmailVerificationTest extends TestCase
{
    use DatabaseTransactions;

    /**
     * Test email verification from verified user.
     *
     * @return void
     */
    public function test_verified_user_cant_verify_email()
    {
        // Create a user without verified email
        $user = User::factory()->verified()->create();
        // Send email verification link
        $response = $this->actingAs($user)->postJson('/api/email/resend');
        $response->assertStatus(422)
            ->assertJson([
                'message' => 'Email déjà vérifié.'
            ]);
    }

    /**
     * Test email verification from unverified user.
     *
     * @return void
     */
    public function test_unverified_user_can_verify_email()
    {
        // Create a user without verified email
        $user = User::factory()->create();
        // Send email verification link
        $response = $this->actingAs($user)->postJson('/api/email/resend');
        $response->assertStatus(200)
            ->assertJson([
                'message' => 'Lien de vérification envoyé.'
            ]);
        // Simulate the email verification
        $verificationUrl = URL::temporarySignedRoute(
            'verification.verify',
            now()->addMinutes(60),
            ['id' => $user->id, 'hash' => sha1($user->email)],
            false
        );
        $response = $this->getJson($verificationUrl);
        $response->assertStatus(200)
            ->assertJson(['message' => 'Email vérifié. Vous allez être redirigé.'
            ]);
        // Confirm the user's email is now verified
        $user->refresh();
        $this->assertNotNull($user->email_verified_at);
    }

    /**
     * Test invalid verification link with extra URL parameter.
     *
     * @return void
     */
    public function test_invalid_verification_link_with_extra_parameter()
    {
        $user = User::factory()->create();

        $validUrl = URL::temporarySignedRoute(
            'verification.verify',
            now()->addMinutes(60),
            ['id' => $user->id, 'hash' => sha1($user->email)],
            false
        );

        // Add an extra parameter to make the signature invalid
        $tamperedUrl = $validUrl . '&extra=invalid';

        $response = $this->getJson($tamperedUrl);

        $response->assertStatus(403)
            ->assertJson([
                "message" => "Invalid signature."
            ]);
    }

    /**
     * Test invalid verification link with different id/hash.
     *
     * @return void
     */
    public function test_invalid_verification_link_with_wrong_hash()
    {
        $user = User::factory()->create();

        // Generate a valid URL and then tamper with the hash to force an invalid signature
        $invalidUrl = URL::temporarySignedRoute(
            'verification.verify',
            now()->addMinutes(60),
            ['id' => $user->id, 'hash' => sha1('invalid-email@example.com')]
        );

        $response = $this->getJson($invalidUrl);

        $response->assertStatus(403)
            ->assertJson([
                "message" => 'Invalid signature.'
            ]);
    }

    /**
     * Test expired verification link.
     *
     * @return void
     */
    public function test_expired_verification_link()
    {
        $user = User::factory()->create();

        // Generate a valid URL and then tamper with the hash to force an invalid signature
        $invalidUrl = URL::temporarySignedRoute(
            'verification.verify',
            now()->subMinutes(60),
            ['id' => $user->id, 'hash' => sha1($user->email)],
            false
        );

        $response = $this->getJson($invalidUrl);

        $response->assertStatus(403)
            ->assertJson([
                "message" => "Invalid signature."
            ]);
    }
}
