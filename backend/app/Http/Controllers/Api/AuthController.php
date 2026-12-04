<?php

namespace App\Http\Controllers\Api;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Shop;
use App\Http\Controllers\Controller;
use Carbon\Carbon;
use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rules\Password as PasswordRules;
use Laravel\Sanctum\PersonalAccessToken;


class AuthController extends Controller
{
    /**
     * Determine if a token is expired based on its expiration date.
     */
    private function isTokenExpired($token)
    {
        // Ensure `expires_at` is set; otherwise, consider it valid indefinitely
        return $token->expires_at && $token->expires_at->isPast();
    }

    /**
     * Returns the number of Users in db.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function count(): JsonResponse
    {
        $shopsCount = User::count();

        return $this->sendResponse($shopsCount, 'User count returned successfully.');
    }

    /**
     * Register user using custom hashing.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function signup(Request $request): JsonResponse
    {
        // gets locale from Frontend header
        $locale = $this->parseAcceptLanguage($request->header('Accept-Language', 'en'));
        $validator = Validator::make($request->all(), [
            'politeness' => 'required|string|max:50',
            'lastname' => 'required|string|max:255',
            'firstname' => 'required|string|max:255',
            'email' => 'required|max:255|email|unique:users,email',
            'phone' => 'nullable|string|max:100',
            'password' => ['required', PasswordRules::min(8)->letters()->numbers()->symbols()],
            'password_confirmation' => 'required|same:password',
        ]);

        if ($validator->fails()) {
            Log::error('Validation Error', [$validator->errors()], 422);
            return $this->sendError('Validation Error', $validator->errors(), 422);
        }

        $input = $request->all();

        // hashing password before creation
        $input['password'] = Hash::make($request->password);

        // setting user locale based on header
        $input['locale'] = $locale;

        $user = User::create($input);

        // sends verification email
        $user->sendEmailVerificationNotification();
        $success['user'] = $user;

        return $this->sendResponse($success, __('auth.registerSuccess'), 201);
    }

    /**
     * Logs in user using custom hashing.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function signin(Request $request)
    {
        $token = $request->bearerToken();

        if ($token) {
            return $this->sendResponse('Already logged in', 'Déjà connecté, redirection.');
        }

        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
            'password' => 'required',
            'remember' => 'boolean'
        ]);

        if ($validator->fails()) {
            return $this->sendError('Validation Error', $validator->errors(), 422);
        }

        $user = User::where('email', $request['email'])->first();

        // When user is not found in db
        if (!$user) {
            return $this->sendResponse('User not exist', __('auth.failed'), 401);
        }

        // Proceeds to authenticate
        if ($user && Hash::check($request['password'], $user->password)) {

            $success['user'] = $user;
            $remember = $request->boolean('remember', false);

            // **Differentiate API vs Web**
            if ($request->is('api/*')) {
                // ✅ API Authentication: Issue Tokens
                $accessToken = $user->createToken('access_token', ["*"], now()->addHour());
                $refreshToken = $user->createToken('refresh_token', ["refresh"], now()->addDays(7));

                $success['access_token'] = $accessToken->plainTextToken;
                $success['refresh_token'] = $refreshToken->plainTextToken;

                return $this->sendResponse($success, __('auth.loginSuccess'));
            }

            Auth::login($user, $remember);
            $request->session()->regenerate();

            return $this->sendResponse($success, __('auth.loginSuccess'));
        } else {
            return $this->sendError('Veuillez vérifier vos identifiants.', ['error' => __('auth.unauthorized')], 401);
        }
    }

    /**
     * Check if user is authenticated and return user data.
     */
    public function session(Request $request)
    {
        $user = Auth::user();
        return response()->json([
            'authenticated' => Auth::check(),
            'user' => $user ? User::with('shops')->find($user->id) : null
        ]);
    }

    /**
     * Refresh the user's access token
     */
    public function refresh_tokens(Request $request)
    {
        $refreshToken = $request->bearerToken();

        if (!$refreshToken) {
            return $this->sendResponse('Login required.', 'Login again', 401);
        }

        try {
            // Find the refresh token and validate it
            $token = PersonalAccessToken::findToken($refreshToken);
            if (!$token || !$token->can('refresh')) {
                Log::error('Invalid or unauthorized token. Needs relog.', []);
                return $this->sendError('Invalid token. Please login again.', 'Invalid Token', 401);
            }

            // Deletes expired refresh token
            if ($this->isTokenExpired($token)) {
                Log::error('Token expired. Deleting token.', ['token_id' => $token->id]);
                $token->delete(); // Delete expired token
                return $this->sendError('Token Expired. Please login again.', 'Token Expired', 401);
            }

            // Retrieve the user from the token
            $user = $token->tokenable;

            // Check if an existing access token is still valid
            $accessToken = $user->tokens()->where('name', 'access_token')->first();
            if ($accessToken && !$this->isTokenExpired($accessToken)) {
                return $this->sendResponse([], 'Session still valid.');
            }

            // Delete old access tokens and issue a new one
            $user->tokens()->where('name', 'access_token')->delete();
            $newTokenExpiry = now()->addHour();
            $newAccessToken = $user->createToken('access_token', ['*'], $newTokenExpiry);

            // Convert expiry date to Carbon instance (if not already a Carbon instance)
            $expiresAtCarbon = Carbon::parse($newTokenExpiry);

            // Get the current time (now)
            $now = now();

            // Calculate the difference in seconds
            $maxAge = $expiresAtCarbon->diffInSeconds($now);

            Log::info('Sent new access token to Frontend', ['acces_token' => 'secret']);
            return $this->sendResponse(['access_token' => $newAccessToken->plainTextToken, 'max_age' => $maxAge], 'Refreshed tokens successfully');
        } catch (\Exception $e) {
            Log::error('Failed token refresh', [$e->getMessage()]);
            return $this->sendError('Failed token refresh', [
                'message' => 'Token refresh failed',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Logs out user and revokes their token.
     *
     * @return \Illuminate\Http\JsonResponse
     */
    public function signout(Request $request): JsonResponse
    {
        $user = $request->user();

        // token-based authentication
        if ($user) {
            if ($request->bearerToken()) {
                // Revoke API tokens if using Sanctum or Passport
                $user->tokens()->delete();
                return response()->json([], 204);
            }
        }

        // Check if session-based (Web) authentication should also be cleared
        if ($request->hasSession()) {
            Auth::logout();
            $request->session()->invalidate();
        }

        return response()->json([], 204);
    }

    /** -------------------------------------------------------------------------------------------------
	 * PROFILE related functions
	 * -------------------------------------------------------------------------------------------------- */
    public function profile(Request $request)
    {
        $user = $request->user();
        $userWithShops = User::with('shops')->find($user->id);
        return $this->sendResponse($userWithShops, 'User fetched successfully.');
    }

    public function update(Request $request)
    {
		$locale = $this->parseAcceptLanguage($request->header('Accept-Language', 'en'));
        $user = $request->user();

        if (!$user) {
            return $this->sendError('Unauthorized', ['error' => 'You may not perform this action'], 401);
        }
        $validator = Validator::make($request->all(), [
            'politeness' => 'required|string|max:50',
            'lastname' => 'required|string|max:255',
            'firstname' => 'required|string|max:255',
            'company' => 'nullable|string|max:255',
            'address' => 'nullable|string',
            'state' => 'nullable|string|max:255',
            'country' => 'nullable|string|max:255',
            'zip' => 'nullable|string|max:10',
            'city' => 'nullable|string|max:255',
            'phone' => 'nullable|string|max:100',
        ]);

        if ($validator->fails()) {
            Log::error('Validation Error', [$validator->errors()], 422);
            return $this->sendError($validator->errors(), 'Validation Error', 422);
        }

        $input = $request->only('politeness', 'lastname', 'firstname', 'company', 'address', 'state', 'country', 'zip', 'city', 'phone');

        $user->update($input);
        $success['user'] = $user;

        return $this->sendResponse($success, __('messages.profile_update_success'), 200);
    }

    public function update_locale(Request $request)
    {
		$locale = $this->parseAcceptLanguage($request->header('Accept-Language', 'en'));
        $user = $request->user();

        if (!$user) {
            Log::error('No user found', ['Login to perform action.'], 401);
            return $this->sendError('No user found', __('auth.unauthorized'), 401);
        }
        $validator = Validator::make($request->all(), [
            'locale' => 'required|string|in:de,en,fr,it',
        ]);

        if ($validator->fails()) {
            Log::error('Validation Error', [$validator->errors()], 422);
            return $this->sendError($validator->errors(), 'Validation Error', 422);
        }
        $input = $request->only('locale');

        $user->update($input);
        $success['locale'] = $user->locale;

        return $this->sendResponse($success, __('messages.profile_locale_success'), 200);
    }

    public function delete(Request $request)
    {
        try {
            // DB::beginTransaction();
			$user = $request->user();

            // if (!$user) {
            //     return $this->sendError('Unauthorized', ['error' => 'You may not perform this action'], 401);
            // }
			if ($user) {
				if ($request->bearerToken()) {
					// Revoke API tokens if using Sanctum or Passport
					$user->tokens()->delete();
				}
			}

			// Check if session-based (Web) authentication should also be cleared
			if ($request->hasSession()) {
				Auth::logout();
				$request->session()->invalidate();
			}

            if ($user->images) { // Delete all associated image files
                foreach ($user->images as $image) {
                    $filePath = public_path($image->file_path);
                    if (File::exists($filePath)) {
                        File::delete($filePath);
                    }
                }
            }

            // Delete the user (will cascade delete image records and set shop author and owner to null)
            $user->delete();

            // Delete the directory if it's empty
            $directoryPath = public_path("images/users/{$user->id}");
            if (File::exists($directoryPath) && count(File::files($directoryPath)) === 0) {
                File::deleteDirectory($directoryPath);
            }

            DB::commit();
            return $this->sendResponse([], 'Profile Deleted Successfully', 204);
        } catch (Exception $e) {
            DB::rollBack();
            Log::error('Error in AuthController@delete: ' . $e->getMessage());
            return $this->sendError('Error deleting user', [$e->getMessage()], 500);
        }
    }

    public function shops(Request $request)
    {
        $user = $request->user();
        $shops = Shop::with(['users', 'type', 'categories'])
            ->where('user_id', $user->id)
            ->get();
        return $this->sendResponse($shops, 'Shops fetched successfully.');
    }
}
