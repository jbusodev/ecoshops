<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'unit',
        'available',
        'price_min',
        'price_max',
        'shop_id'
    ];

    protected $casts = [
        'name' => 'string',
        'description' => 'string',
        'unit' => 'string',
        'price_min' => 'float',
        'price_max' => 'float',
        'available' => 'integer',
        'shop_id' => 'integer',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    protected $with = ['images'];

    public function shop()
    {
        return $this->belongsTo(Shop::class, 'shop_id');
    }

    public function images()
    {
        return $this->hasMany(Image::class, 'product_id');
    }
}
