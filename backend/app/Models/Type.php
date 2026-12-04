<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class Type extends Model
{
    // Relationships 
    public function shops()
    {
        return $this->hasMany(Shop::class);
    }
}
