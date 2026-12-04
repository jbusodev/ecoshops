<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Auth\Events\Verified;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\URL;

class VerificationController extends Controller
{
    /**
     * Send User verification email.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function resend(Request $request)
    {
        if ($request->user()->hasVerifiedEmail()) {
            return $this->sendResponse([], 'Email déjà vérifié.', 422);
        }
        $request->user()->sendEmailVerificationNotification();

        return $this->sendResponse([], 'Lien de vérification envoyé.', 200);
    }

    /**
     * Verifies email.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function verify(Request $request, $id, $hash)
    {
		$locale = $this->parseAcceptLanguage($request->header('Accept-Language', 'en'));
        try {
            $user = User::findOrFail($id);

            // When User is not found.
            if (!$user) {
                Log::error("User not found in VerificationController@verify");
                return $this->sendResponse('User not Found', 'User not found in request', 400);
            }
            // When User is already verified.
            if ($user->hasVerifiedEmail()) {
                Log::error("Already Verfied in VerificationController@verify");
                return $this->sendError('Votre email déjà vérifié', ['error' => 'Email already verified.'], 422);
            }

            // Check if the request has a valid signature
            if (!URL::hasValidSignature($request, false)) {
                Log::error('Invalid signature', [
                    'expected' => $request->url(),
                    'received' => $request->fullUrl(),
                ]);
                return $this->sendError('Invalid signature', ["Le lien n'est plus valide. Renvoyer un nouveau lien."], 403);
            }

            // Check if the URL has a valid signature
            if ($user && sha1($user->email) !== $hash) {
                Log::error('Invalid signature', ['Link is invalid']);
                return $this->sendError('Invalid signature.', ["Le lien n'est plus valide. Envoyer un nouveau lien."], 403);
            }

            if ($user->markEmailAsVerified()) {
                event(new Verified($user));
                $success['user'] = $user;
                if ($request->is('api/*')) {
                    $user->tokens()->delete();
                    $success['access_token'] = $user->createToken('access_token', ["refresh"], now()->addHour())->plainTextToken;
                    $success['refresh_token'] = $user->createToken('refresh_token', ["*"], now()->addDays(7))->plainTextToken;
                    return $this->sendResponse($success, "Email vérifié. Vous allez être redirigé.");
                }
                Auth::login($user);
                $request->session()->regenerate();
                return $this->sendResponse($success, "Email vérifié. Vous allez être redirigé.");
            }
        } catch (Exception $e) {
            Log::error('Error in VerificationController@verify: ', [$e->getMessage()]);
            return $this->sendError('Email verification Error.', ['error' => 'Could not verify email.']);
        }
    }
}
