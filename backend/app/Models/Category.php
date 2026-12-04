<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class Category extends Model
{
    // protected $table = 'ShopCategory';
    // protected $primaryKey = 'ShopCategory_ID';



    public function shops()
    {
        return $this->belongsToMany(Shop::class, 'shop_category', 'category_id');
    }
}
