<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'store_id', 'name', 'slug', 'description', 'image_url',
        'wallpaper_url', 'icon', 'parent_id', 'sort_order',
        'is_active', 'show_in_mega_menu',
    ];

    protected $casts = [
        'is_active'          => 'boolean',
        'show_in_mega_menu'  => 'boolean',
    ];

    public function store()
    {
        return $this->belongsTo(Store::class);
    }

    public function parent()
    {
        return $this->belongsTo(Category::class, 'parent_id');
    }

    public function children()
    {
        return $this->hasMany(Category::class, 'parent_id');
    }

    public function products()
    {
        return $this->belongsToMany(Product::class, 'product_categories');
    }
}
