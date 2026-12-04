<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Laravel\Sanctum\PersonalAccessToken;
use Laravel\Sanctum\TransientToken;
use Symfony\Component\HttpFoundation\Response;

class CheckTokenExpiry
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user) {
            return $next($request);
        }

        $token = $user->currentAccessToken();

        // Skip expiry check for TransientToken (used in testing)
        if ($token instanceof TransientToken) {
            return $next($request);
        }

        // Only perform expiry check on PersonalAccessToken
        if ($token instanceof PersonalAccessToken) {
            // Check if expires_at exists and is in the past
            if ($token->expires_at && $token->expires_at->isPast()) {
                $token->delete();

                return $this->sendError('Token expired', ['message' => 'Token expired.'], 401);
            }
        }

        return $next($request);
    }

    /**
     * Send an error response.
     *
     * @param string $message
     * @param array $errors
     * @param int $statusCode
     * @return \Illuminate\Http\JsonResponse
     */
    protected function sendError(string $message, array $errors = [], int $statusCode = 400)
    {
        return response()->json([
            'success' => false,
            'message' => $message,
            'errors' => $errors
        ], $statusCode);
    }
}