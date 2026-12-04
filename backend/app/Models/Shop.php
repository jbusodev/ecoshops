<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;


class Shop extends Model
{
    use HasFactory;
    /**
     * The attributes that are mass assignable.
     *
     * @var array
     */
    protected $fillable = [
        'name',
        'description',
        'address',
        'latitude',
        'longitude',
        'state',
        'city',
        'zip',
        'country',
        'openingTime',
        'label',
        'phone',
        'website',
        'type_id',
        'user_id',
        'created_by',
        'status'
    ];

    protected $appends = ['categories_ids'];

    public function scopeWithDistanceFrom($query, float $latitude, float $longitude): Builder
    {
        $distanceFormula = '(6371 * acos(
        cos(radians(?)) * cos(radians(latitude)) *
        cos(radians(longitude) - radians(?)) +
        sin(radians(?)) * sin(radians(latitude))
    ))';

        return $query->select('*')
            ->selectRaw("$distanceFormula AS distance", [$latitude, $longitude, $latitude]);
    }

    protected function trimEscapeCharacters($value)
    {
        if (is_string($value)) {
            // removing starting and trailing whitespace
            $value = rtrim($value, "\r\n");
            // replacing multiple spaces/tab by a single space
            $value = preg_replace('/[ \t]+/', ' ', $value);
            $value = trim($value);
        }
        return $value;
    }

    public function toArray()
    {
        $array = parent::toArray();
        foreach ($array as $key => $value) {
            $array[$key] = $this->trimEscapeCharacters($value);
        }
        return $array;
    }

    // Relationships

    /**
     * Return the Shop's images.
     */
    public function images()
    {
        return $this->hasMany(Image::class)
            ->orderBy('imageNumber');
    }

    /** 
     * Returns the Shop's categories.
     */
    public function categories()
    {
        return $this->belongsToMany(Category::class);
    }

    public function getCategoriesIdsAttribute()
    {
        return $this->categories->pluck('id');
    }

    /**
     * Returns the Shop's products.
     */
    public function products()
    {
        return $this->hasMany(Product::class);
    }

    /**
     * Returns Shop type.
     */
    public function type()
    {
        return $this->belongsTo(Type::class);
    }

    /**
     * Return all users who interacted with the shop (create/update).
     *
     */
    public function users()
    {
        return $this->belongsToMany(User::class);
    }

    // public function ownedBy()
    // {
    //     return $this->belongsTo(User::class);
    // } 
    
    public function createdBy()
    {
        return $this->belongsTo(User::class, 'created_by')->select(['id', 'firstname', 'lastname', 'email', 'email_verified_at']);
    }
}
