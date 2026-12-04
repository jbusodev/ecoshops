<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class WordPressAuth
{
    private $secret_key;

    public function __construct()
    {
        $this->secret_key = config('wordpress.api_secret');
    }

    public function handle(Request $request, Closure $next)
    {

        $authHeader = $request->header('Authorization');

        if (!$authHeader || !str_starts_with($authHeader, 'Bearer ')) {
            Log::warning('WP-request attempt /!\\');
            return response()->json(['message' => 'Forbidden'], 403);
        }

        $token = substr($authHeader, 7);

        // Split token into payload and signature
        $parts = explode('.', $token);
        if (count($parts) !== 2) {
            Log::warning('WP-request attempt with bearer /!\\: ' . count($parts));
            return response()->json(['message' => 'Forbidden'], 403);
        }

        [$token_string, $signature] = $parts;

        // Verify signature
        $expected_signature = hash_hmac('sha256', $token_string, $this->secret_key);

        if (!hash_equals($expected_signature, $signature)) {
            Log::warning('WP-request attempt with signature /!\\');
            return response()->json(['message' => 'Forbidden'], 403);
        }

        // Decode payload
        $payload = json_decode(base64_decode($token_string));
        if (!$payload) {
            Log::warning('WP-request attempt with token /!\\');
            return response()->json(['message' => 'Forbidden'], 403);
        }

        // Check token age (optional)
        if (time() - $payload->timestamp > 3600) { // 1 hour expiration
            Log::warning('WP-request attempt with expired token /!\\');
            return response()->json(['message' => 'Forbidden'], 403);
        }

        // Verify WordPress user and role
        $wpUser = DB::table('wp_users')
            ->join('wp_usermeta', 'wp_users.ID', '=', 'wp_usermeta.user_id')
            ->where('wp_users.ID', $payload->user_id)
            ->where('wp_usermeta.meta_key', 'wp_user_level')
            ->first();

        if (!$wpUser) {
            Log::warning('WP-request attempt with good token! - wrong user /!\\');
            return response()->json(['message' => 'Forbidden'], 403);
        }

        // Check if user has sufficient privileges
        $userLevel = (int) $wpUser->meta_value;
        if ($userLevel < 7) { // WordPress editor level is 7
            Log::warning('WP-request attempt with good token & user - wrong credentials /!\\');
            return response()->json(['message' => 'Forbidden'], 403);
        }
        $request->merge(['wp_user' => (array) $wpUser]);

        return $next($request);
    }
}
