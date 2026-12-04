<?php

use App\Http\Controllers\Api\HomeController;
use App\Http\Controllers\Api\ShopController;
use App\Http\Controllers\Api\TypeController;
use App\Http\Controllers\Api\ImageController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PasswordController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\VerificationController;
use Illuminate\Support\Facades\Route;
/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/


Route::middleware(['api'])->group(function () {
    Route::prefix('auth')->group(function () {
        // Authentication Routes
        Route::post('/register', [AuthController::class, 'signup']);
        Route::post('/login', [AuthController::class, 'signin']);
        Route::post('/session', [AuthController::class, 'session'])->middleware('auth:sanctum');
        Route::post('/logout', [AuthController::class, 'signout'])->middleware('auth:sanctum');
    });
    // Public Routes
    Route::get('/', HomeController::class);

    // Email verification Routes
    Route::group(['prefix' => 'email'], function () {
        Route::middleware(['auth:sanctum'])->group(function () {
            Route::post('/resend', [VerificationController::class, 'resend'])->name('verification.resend');
        });
        Route::get('/verify/{id}/{hash}', [VerificationController::class, 'verify'])->name('verification.verify')->middleware('signed:relative');
    });

    // Password Reset Routes
    Route::group(['prefix' => 'password'], function () {
        Route::post('/email', [PasswordController::class, 'resend'])->name('password.resend');
        Route::post('/reset', [PasswordController::class, 'reset'])->name('password.reset');
    });

    // Data Routes
    Route::get('/types', TypeController::class);
    Route::get('/categories', CategoryController::class);
    Route::get('/images', ImageController::class);
    Route::get('/images/{id}', [ImageController::class, 'show'])->name('image.show');

    // stats routes
    Route::get('/stats/users', [AuthController::class, 'count']);
    Route::get('/stats/shops', [ShopController::class, 'count']);
    Route::get('/stats/countries', [ShopController::class, 'countries_count']);

    /*
     * User Routes
     */
    Route::middleware(['auth:sanctum'])->group(function () {
        Route::get('/profile', [AuthController::class, 'profile']);
        Route::patch('/profile/edit', [AuthController::class, 'update']);
        Route::patch('/profile/locale', [AuthController::class, 'update_locale']);
        Route::get('/user/shops', [AuthController::class, 'shops']);
        Route::delete('/profile/delete', [AuthController::class, 'delete']);
    });

    /*
     * Shop Routes
     */
    Route::group(['prefix' => 'shops'], function () {
        /* -------------------- Wordpress Routes ------------------------------- */
        // Public Routes
        Route::get('/all', [ShopController::class, 'index_wp']); // WordPress
        Route::get('/drafts', [ShopController::class, 'drafts']); // WordPress
        Route::get('/reports', [ReportController::class, 'index_wp']);
        // Sercret-Protected Routes 
        Route::middleware('wordpress.auth')->group(function () {
            Route::patch('/{id}/publish', [ShopController::class, 'publish'])->where('id', '[0-9]+'); // WordPress protected
            Route::delete('/{id}/wp-delete', [ShopController::class, 'delete_from_wordpress'])->where('id', '[0-9]+'); // WordPress protected
        });
        /** ------------------------ END ----------------------------------------- */

        Route::get('/{latitude}/{longitude}', [ShopController::class, 'index']);
        Route::get('/{id}', [ShopController::class, 'get'])->where('id', '[0-9]+');
        Route::get('/{id}/{latitude}/{longitude}', [ShopController::class, 'get'])->where(['id' => '[0-9]+', 'latitude' => '-?\d+(\.\d+)?', 'longitude' => '-?\d+(\.\d+)?']);
        // Private Routes
        Route::middleware(['auth:sanctum'])->group(function () {
            Route::post('/', [ShopController::class, 'create']);
            Route::patch('/{id}', [ShopController::class, 'update'])->where('id', '[0-9]+');
            Route::post('/{shopId}/report', [ReportController::class, 'create']);
            Route::patch('/{id}/owner', [ShopController::class, 'claim'])->where('id', '[0-9]+');
            Route::patch('/{id}/unclaim', [ShopController::class, 'unclaim'])->where('id', '[0-9]+');
            Route::delete('/{id}', [ShopController::class, 'delete'])->where('id', '[0-9]+');
        });
    });

    /*
     * Product Routes
     */
    Route::group(['prefix' => 'products'], function () {
        Route::get('/', ProductController::class);
        // Private Routes
        Route::middleware(['auth:sanctum'])->group(function () {
            Route::post('/', [ProductController::class, 'create']);
            Route::get('/{id}', [ProductController::class, 'get'])->where('id', '[0-9]+');
            Route::patch('/{id}', [ProductController::class, 'update']);
            Route::delete('/{id}', [ProductController::class, 'delete']);
        });
    });
});

Route::fallback(function () {
    abort(404);
});
