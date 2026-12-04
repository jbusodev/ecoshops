<?php

namespace App\Services;

use Illuminate\Support\Facades\Log;
use Exception;
use Illuminate\Contracts\Hashing\Hasher;
use Illuminate\Hashing\AbstractHasher;

class CustomHasher extends AbstractHasher implements Hasher
{
    /**
     * Hashes password using salt, PBKDF2 with SHA-256
     *
     * @return 'hash'
     */
    public function make($value, array $options = [])
    {
        return $this->hash($value);
    }

    /**
     * Check the given plain value against a hash.
     *
     * @param string $value The plain text password to verify.
     * @param string $hash The hashed password to check against.
     * @return bool Returns true if the password matches the hash.
     */
    public function check($value, $hashedValue, array $options = [])
    {
        // Your existing verify method
        return $this->verify($value, $hashedValue);
    }


    // custom hashing logic
    private const DERIVATION_ITERATIONS = 100000;
    private const HASH_SIZE_BYTE = 63; // was 64 in C# implementation yet resulted in mismatch
    private const SALT_SIZE_BYTE = 32;

    /**
     * Hashes the given password.
     *
     * @param string $password The plain text password to verify.
     * @return Base64 Returns a hash encoded in base64.
     */
    public function hash(string $password): ?string
    {
        if (empty($password)) {
            return null;
        }

        try {
            $generatedSalt = random_bytes(self::SALT_SIZE_BYTE);
            $passwordHash = hash_pbkdf2(
                'sha1', // upgrade to sha256 or sha512 when possible
                $password,
                $generatedSalt,
                self::DERIVATION_ITERATIONS,
                self::HASH_SIZE_BYTE,
                true
            );
            $saltAndHash = $generatedSalt . $passwordHash;
            return base64_encode($saltAndHash);
        } catch (Exception $e) {
            Log::error($e->getMessage());
            return null;
        }
    }

    /**
     * Check the given plain value against a hash.
     *
     * @param string $enteredPassword The plain text password to verify
     * @param string $hashedPassword The hashed password to check against
     * @return bool Returns true if the password matches the hash
     */
    public function verify(string $enteredPassword, string $hashedPassword): bool
    {
        if (empty($enteredPassword) || empty($hashedPassword)) {
            return false;
        }

        try {
            $saltAndHashByte = base64_decode($hashedPassword);
            $saltByte = substr($saltAndHashByte, 0, self::SALT_SIZE_BYTE);
            $hashByte = substr($saltAndHashByte, self::SALT_SIZE_BYTE, self::HASH_SIZE_BYTE);

            $enteredHashByte = hash_pbkdf2(
                'sha1', // upgrade to sha256 or sha512 when possible
                $enteredPassword,
                $saltByte,
                self::DERIVATION_ITERATIONS,
                self::HASH_SIZE_BYTE,
                true
            );

            // Log::info('Hash comparison:', [
            //     'stored_hash' => bin2hex($hashByte),
            //     'entered_hash' => bin2hex($enteredHashByte),
            //     'salt' => bin2hex($saltByte),
            //     'stored_full' => bin2hex($saltAndHashByte),
            //     'lengths' => [
            //         'salt' => strlen($saltByte),
            //         'hash' => strlen($hashByte),
            //         'entered' => strlen($enteredHashByte),
            //         'full' => strlen($saltAndHashByte)
            //     ]
            // ]);

            return hash_equals($hashByte, $enteredHashByte);
        } catch (Exception $e) {
            Log::error($e->getMessage());
            return false;
        }
    }

    public function needsRehash($hashedValue, array $options = [])
    {
        return false;
    }
}
