<?php
// Moderls/User
namespace App\Models;

use App\Notifications\ShopApprovedNotification;
use App\Notifications\VerifyEmailNotification;
use Illuminate\Contracts\Auth\CanResetPassword;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable implements MustVerifyEmail, CanResetPassword
{
    use HasApiTokens, HasFactory, Notifiable;

    protected static function boot()
    {
        parent::boot();

        // revoking all tokens when deleting a user
        static::deleting(function ($user) {
            $user->tokens()->delete(); // Deletes all associated tokens
        });
    }

    public $timestamps = true;

    /**
     * The attributes that are mass assignable.
     *
     * @var string[]
     */
    protected $fillable = [
        'lastname',
        'firstname',
        'email',
        'password',
        'politeness',
        'address',
        'state',
        'company',
        'country',
        'zip',
        'city',
        'phone',
        'locale'
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array
     */
    protected $hidden = [
        'password',
    ];

    public function preferredLocale()
    {
        return $this->locale ?? config('app.locale'); // Default to app locale if none is set
    }

    public function hasVerifiedEmail()
    {
        return $this->email_verified_at !== null;
    }

    public function sendEmailVerificationNotification()
    {
        $this->notify(new VerifyEmailNotification());
    }

    public function notifyShopApproved($shopId, $shopName)
    {
        $this->notify(new ShopApprovedNotification($shopId, $shopName));
    }


    // Relationships

    public function images()
    {
        return $this->hasMany(Image::class, 'user_id');
    }

    /**
     * Returns shops created by user.
     */
    public function createdShops()
    {
        return $this->hasMany(Shop::class, 'created_by');
    }

    /**
     * Returns shops owned by user.
     */
    public function shops()
    {
        return $this->hasMany(Shop::class, 'user_id');
    }
}
