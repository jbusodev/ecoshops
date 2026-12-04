<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Report extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array
     */
    protected $fillable = [
        'reason',
        'comment',
        'sent_by',
        'shop_id',
    ];

    public function shop()
    {
        return $this->belongsTo(Shop::class, 'shop_id')->select(['id', 'name']);
    }

    public function sentBy()
    {
        return $this->belongsTo(User::class, 'sent_by')->select(['id', 'firstname', 'lastname', 'email', 'email_verified_at']);
    }
}
