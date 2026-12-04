<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PasswordController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\ShopController;
use App\Http\Controllers\Api\VerificationController;
use Illuminate\Support\Facades\Route;

// Session-based authentication (for web users)
Route::middleware(['web'])->group(function () {
    // authentication routes
    Route::prefix('auth')->group(function () {
        Route::post('/login', [AuthController::class, 'signin']);
        Route::post('/session', [AuthController::class, 'session'])->middleware('auth');
        Route::post('/logout', [AuthController::class, 'signout'])->middleware('auth');
    });
    // Email verification Routes
    Route::group(['prefix' => 'email'], function () {
        Route::middleware(['auth:sanctum'])->group(function () {
            Route::post('/resend', [VerificationController::class, 'resend'])->name('verification.resend');
        });
    });

    // Password Reset Routes
    Route::group(['prefix' => 'password'], function () {
        Route::post('/email', [PasswordController::class, 'resend'])->name('password.resend');
        Route::post('/reset', [PasswordController::class, 'reset'])->name('password.reset');
    });

    /*
     * User Routes
     */
    Route::middleware(['auth'])->group(function () {
        Route::get('/profile', [AuthController::class, 'profile']);
        Route::patch('/profile/edit', [AuthController::class, 'update']);
        Route::patch('/profile/locale', [AuthController::class, 'update_locale']);
        Route::delete('/profile/delete', [AuthController::class, 'delete']);
    });

    /*
     * Shop Routes
     */
    Route::group(['prefix' => 'shops'], function () {
        // READ shops
        Route::get('/{id}', [ShopController::class, 'get'])->where('id', '[0-9]+');
        Route::get('/{id}/{latitude}/{longitude}', [ShopController::class, 'get'])->where(['id' => '[0-9]+', 'latitude' => '-?\d+(\.\d+)?', 'longitude' => '-?\d+(\.\d+)?']);

        // Private Routes
        Route::middleware(['auth:sanctum'])->group(function () {
            // Shop CRUD
            Route::post('/', [ShopController::class, 'create']);
            Route::patch('/{id}', [ShopController::class, 'update'])->where('id', '[0-9]+');
            Route::patch('/{id}/{latitude}/{longitude}', [ShopController::class, 'update'])->where(['id' => '[0-9]+', 'latitude' => '-?\d+(\.\d+)?', 'longitude' => '-?\d+(\.\d+)?']);
            Route::delete('/{id}', [ShopController::class, 'delete'])->where('id', '[0-9]+');
            // Shop claim / unclaim
            Route::patch('/{id}/owner', [ShopController::class, 'claim'])->where('id', '[0-9]+');
            Route::patch('/{id}/unclaim', [ShopController::class, 'unclaim'])->where('id', '[0-9]+');
            // Shop report
            Route::post('/{id}/report', [ReportController::class, 'create']); # creates a report for a shop - listed on WordPress Dashboard
        });
    });

    /*
     * Product Routes
     */
    Route::group(['prefix' => 'products'], function () {
        // Private Routes
        Route::middleware(['auth:sanctum'])->group(function () {
            Route::post('/', [ProductController::class, 'create']);
            Route::patch('/{id}', [ProductController::class, 'update']);
            Route::delete('/{id}', [ProductController::class, 'delete']);
        });
    });
});
