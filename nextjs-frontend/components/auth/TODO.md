# Auth Config

## User Model

First, ensure your `User` model is correctly configured to hash the password. Here’s a sample implementation for the `User` model, focusing on the password mutator:

```php
namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class User extends Authenticatable
{
    use HasFactory, Notifiable;

    protected $fillable = [
        'politness',
        'lastname',
        'firstname',
        'email',
        'phone',
        'password',
    ];

    // Password mutator to hash the password when setting it
    public function setPasswordAttribute($value)
    {
        $this->attributes['password'] = Hash::make($value);
    }
}
```

## AuthController

Now, let's refine your `AuthController`. Here's a more complete and structured version, ensuring best practices for validation, error handling, and response formatting:

```php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use App\Models\User;
use App\Http\Controllers\BaseController; // Make sure you have this or modify as needed

class AuthController extends BaseController
{
    public function signup(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'politness' => 'required|in:Monsieur,Madame,Préfère ne pas dire',
            'lastname' => 'required',
            'firstname' => 'required',
            'email' => 'required|email|unique:users,email',
            'phone' => 'required',
            'password' => 'required|min:6',
            'confirmPassword' => 'required|same:password',
        ]);

        if ($validator->fails()) {
            return $this->sendError('Validation Error', $validator->errors());
        }

        $input = $request->all();
        $input['password'] = bcrypt($input['password']); // This is fine to use, or use the mutator

        $user = User::create($input);
        $success['token'] = $user->createToken('MyAuthApp')->plainTextToken;
        $success['user'] = $user;

        return $this->sendResponse($success, 'User created successfully.');
    }

    public function signin(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
            'password' => 'required',
        ]);

        if ($validator->fails()) {
            return $this->sendError('Validation Error', $validator->errors());
        }

        if (Auth::attempt(['email' => $request->email, 'password' => $request->password])) {
            $authUser = Auth::user();
            $success['token'] = $authUser->createToken('MyAuthApp')->plainTextToken;
            $success['user'] = $authUser;

            return $this->sendResponse($success, 'User signed in successfully.');
        } else {
            return $this->sendError('Unauthorized', ['error' => 'Unauthorized']);
        }
    }

    public function profile(Request $request)
    {
        return $this->sendResponse($request->user(), 'User fetched successfully.');
    }

    public function shops(Request $request)
    {
        $user = $request->user();
        $shops = Shop::with(['users', 'types', 'categories'])
                     ->where('User_ID', $user->id)
                     ->get();
        return $this->sendResponse($shops, 'Shops fetched successfully.');
    }
}
```

## Key Improvements and Considerations

1. **Password Hashing**: In your `User` model, you can either use the mutator or directly hash the password in the signup method. Ensure you’re consistent with the approach.

2. **Validation**: The `signup` method now includes a uniqueness check for the email to prevent duplicate users.

3. **Error Handling**: Standardized error responses make it easier to handle errors on the frontend.

4. **Return User Data**: In the signup and signin responses, consider returning the full user object instead of just the ID for better client usability.

5. **Token Management**: Make sure you have set up the Laravel Sanctum middleware in your `api.php` routes file to handle authentication tokens correctly.

## Routes Setup

Ensure you have the following routes defined in `routes/api.php`:

```php
use App\Http\Controllers\AuthController;

Route::post('signup', [AuthController::class, 'signup']);
Route::post('signin', [AuthController::class, 'signin']);
Route::get('profile', [AuthController::class, 'profile'])->middleware('auth:sanctum');
Route::get('shops', [AuthController::class, 'shops'])->middleware('auth:sanctum');
```

## Testing

1. **Testing Signup**: Send a POST request to `/api/register` with the required fields. Ensure that the response contains the user token and user data.

2. **Testing Signin**: Send a POST request to `/api/login` with valid credentials. Check for the token in the response.

3. **Authenticated Routes**: Access protected routes like `/api/profile` and `/api/user/shops` with the token received after signing in. Include the token in the `Authorization` header as `Bearer <token>` | `credentials : true` using `cookie` package.

## Final Touches

Make sure to install and configure Laravel Sanctum if you haven't already:

```bash
composer require laravel/sanctum
```

Publish the Sanctum configuration:

```bash
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
```

Run migrations:

```bash
php artisan migrate
```

Finally, include the Sanctum middleware in your `api` middleware group within `app/Http/Kernel.php`:

```php
'api' => [
    \Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful::class,
    'throttle:api',
    \Illuminate\Routing\Middleware\SubstituteBindings::class,
],
```

## BONUS: GoogleOAuth Setup

To complete the Google OAuth setup, you'll need to:

### Create a Google Cloud Project

1. Go to the [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select an existing one
3. Enable the Google OAuth2 API

### Configure OAuth Consent Screen

1. Go to **APIs & Services > OAuth consent screen**
2. Choose **External** user type
3. Fill in the required app information
4. Add necessary scopes (email, profile)

### Create OAuth Credentials

1. Go to **APIs & Services > Credentials**
2. Click **Create Credentials > OAuth client ID**
3. Choose **Web application**
4. Add authorized JavaScript origins (your domain)
5. Add authorized redirect URIs
6. Save your **Client ID** and **Client Secret**

### Install required packages

```bash
npm install @react-oauth/google jwt-decode
```
