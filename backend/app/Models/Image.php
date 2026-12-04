<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Log;

class Image extends Model
{
    /**
     * The attributes that are mass assignable.
     *
     * @var array
     */

    // protected $table = 'Image';
    // protected $primaryKey = 'Image_ID';

    protected $fillable = [
        'file_path',
        'original_name',
        'mime_type',
        'imageNumber',
        'shop_id',
        'product_id'
    ];

    protected $casts = [
        'shop_id' => 'integer',             // Foreign Key Shop ID
        'product_id' => 'integer',          // Foreign Key Product ID
        'category_id' => 'integer',         // Foreign Key Category ID
        'imageNumber' => 'integer',         // Integer Image Index
    ];

    protected $appends = ['url'];

    public function getUrlAttribute()
    {
        return asset($this->file_path);
    }

    public function shop()
    {
        return $this->belongsTo(Shop::class, 'shop_id');
    }

    public function product()
    {
        return $this->belongsTo(Product::class, 'product_id');
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
