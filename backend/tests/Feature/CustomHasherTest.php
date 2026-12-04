<?php

namespace Tests\Feature;

use Tests\TestCase;
use Illuminate\Support\Facades\Hash;
use App\Services\CustomHasher;

class CustomHasherTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        // Ensure the custom hasher is registered
        $this->app->singleton(CustomHasher::class, function ($app) {
            return new CustomHasher();
        });
    }

    public function test_custom_hasher_can_hash_password()
    {
        $password = 'secret123';
        $hashedPassword = Hash::make($password);

        $this->assertNotEquals($password, $hashedPassword);
        $this->assertTrue(strlen($hashedPassword) > 0);
    }

    public function test_custom_hasher_can_verify_password()
    {
        $password = 'secret123';
        $hashedPassword = Hash::make($password);

        $this->assertTrue(Hash::check($password, $hashedPassword));
        $this->assertFalse(Hash::check('wrongpassword', $hashedPassword));
    }

    public function test_custom_hasher_produces_different_hashes_for_same_password()
    {
        $password = 'secret123';
        $hash1 = Hash::make($password);
        $hash2 = Hash::make($password);

        $this->assertNotEquals($hash1, $hash2);
    }

    public function test_custom_hasher_can_handle_long_password()
    {
        $longPassword = str_repeat('a', 1000);
        $hashedPassword = Hash::make($longPassword);

        $this->assertNotNull($hashedPassword);
        $this->assertTrue(Hash::check($longPassword, $hashedPassword));
    }
}
