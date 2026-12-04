<?php

namespace App\Providers;

use App\Services\CustomHasher;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\ServiceProvider;

class CustomHashServiceProvider extends ServiceProvider
{
    public function register()
    {
        $this->app->singleton('hash', function () {
            return new CustomHasher();
        });
    }

    public function boot()
    {
        Hash::extend('custom', function () {
            return new CustomHasher();
        });
    }
}
