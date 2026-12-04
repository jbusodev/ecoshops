<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\URL;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     *
     * @return void
     */
    public function register()
    {
        //
    }

    /**
     * Bootstrap any application services.
     *
     * @return void
     */
    public function boot()
    {
        $this->setDatabaseConnection();

        if ($this->app->environment('production', 'staging')) {
            URL::forceScheme('https');
        }
    }

    private function setDatabaseConnection()
    {
        $environment = $this->determineEnvironment();

        if ($environment === 'production') {
            Config::set('database.default', 'mysql');
        } else {
            // Use your local database connection
            Config::set('database.default', 'mysql');
        }
    }

    private function determineEnvironment()
    {
        // Check for APP_ENV first
        $appEnv = config('app.env');

        if ($appEnv === 'production') {
            return 'production';
        }

        // Additional checks can be added here
        // For example, checking server hostname
        // if (gethostname() === 'your-production-server-name') {
        //     return 'production';
        // }

        // Default to local if no production indicators are found
        return 'local';
    }
}
