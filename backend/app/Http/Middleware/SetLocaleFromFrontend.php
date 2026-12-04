<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;

class SetLocaleFromFrontend
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next)
    {
        // Parse the Accept-Language header
        $locale = (new Controller())->parseAcceptLanguage($request->header('Accept-Language', 'en'), config('app.locale'));

        // Set the locale
        app()->setLocale($locale);

        // Continue to the next middleware or controller action
        return $next($request);
    }
}
