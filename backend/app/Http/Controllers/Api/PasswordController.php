<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Notifications\CustomResetPasswordNotification;
use Exception;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password as PasswordRules;
use Illuminate\Support\Str;

class PasswordController extends Controller
{
    /**
     * Sends a password reset link to given email.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function resend(Request $request)
    {
        $request->validate(['email' => 'required|email']);

        $locale = $this->parseAcceptLanguage($request->header('Accept-Language', 'en'));

        $status = Password::sendResetLink(
            $request->only('email'),
            function ($user, string $token) use ($locale) {
                $user->notify((new CustomResetPasswordNotification($token, $locale))->locale($locale));
            }
        );

        if ($status === Password::RESET_LINK_SENT) {
            return $this->sendResponse([$status], 'Password reset link sent.', 200);
        } else {
            Log::error('Email sending error in PasswordController@resend', [__($status)]);
            return $this->sendError(__($status), 'Sending Error', 400);
        }
    }

    /**
     * Resets user password from link.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function reset(Request $request)
    {
		$locale = $this->parseAcceptLanguage($request->header('Accept-Language', 'en'));
        try {
            if ($request->has('token')) {
                $validator = Validator::make($request->all(), [
                    'email' => 'required|email',
                    'token' => 'required',
                    'password' => ['required', 'confirmed', PasswordRules::min(8)->mixedCase()->numbers()->symbols()],
                    'password_confirmation' => 'required|same:password'
                ]);
            } else {
                $validator = Validator::make($request->all(), [
                    'current_password' => 'required',
                    'password' => ['required', 'confirmed', PasswordRules::min(8)->mixedCase()->numbers()->symbols()],
                    'password_confirmation' => 'required|same:password'
                ]);
            }

            // If validation fails, throw ValidationException
            if ($validator->fails()) {
                return response()->json([
                    'error' => 'Validation Error',
                    'messages' => $validator->errors()
                ], 422);
            }

            $user = $request->user();

            $status = Password::reset(
                $request->only('email', 'password', 'password_confirmation', 'token'),
                function ($user, $password) {
                    $user->forceFill([
                        'password' => Hash::make($password)
                    ])->setRememberToken(Str::random(60));
                    $user->save();

                    event(new PasswordReset($user));
                }
            );

            switch ($status) {
                case Password::PASSWORD_RESET:
                    return $this->sendResponse('Success', __($status), 200);

                case Password::INVALID_TOKEN:
                    return $this->sendError('Invalid Token. ', __($status), 422);

                case Password::INVALID_USER:
                    return $this->sendError('No account found', __($status), 404);

                case Password::RESET_THROTTLED:
                    return $this->sendError('Too many requests', __($status), 429);

                default:
                    return $this->sendError('Password Reset Error', __($status), 400);
            }
        } catch (Exception $e) {
            Log::error('Error in PasswordController@reset: ' . $e->getMessage());
            return response()->json(['error' => 'An error occurred while resetting the password.'], 500);
        }
    }
}
