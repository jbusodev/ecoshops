<?php

namespace App\Providers;

use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;

use App\Models\Shop;
use App\Models\User;
use App\Policies\ShopPolicy;
use Dotenv\Util\Str;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Support\Facades\URL;

class AuthServiceProvider extends ServiceProvider
{
    /**
     * The policy mappings for the application.
     *
     * @var array
     */
    protected $policies = [
        Shop::class => ShopPolicy::class,
    ];

    /**
     * Register any authentication / authorization services.
     *
     * @return void
     */
    public function boot()
    {
        $this->registerPolicies();

        ResetPassword::createUrlUsing(function (User $user, string $token) {
            return config('app.frontend_url') . '/password-reset?token=' . $token . '&email=' . urlencode($user->email);
        });

        VerifyEmail::createUrlUsing(function ($notifiable) {
            $frontendUrl = config('app.frontend_url'); // Fetch your frontend base URL from the environment config
            $temporarySignedUrl = URL::temporarySignedRoute(
                'verification.verify', // This is the route used by Laravel to verify emails
                now()->addMinutes(60), // The URL will be valid for 60 minutes
                [
                    'id' => $notifiable->getKey(), // The user's ID
                    'hash' => sha1($notifiable->getEmailForVerification()), // Hashed email
                ],
                false
            );
            $userId = $notifiable->getKey();

            // Build the frontend URL
            return $frontendUrl . '/verify-email/' . $userId . '/' . sha1($notifiable->getEmailForVerification()) . '?' . parse_url($temporarySignedUrl, PHP_URL_QUERY);
        });
    }
}
