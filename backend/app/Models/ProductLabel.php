<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProductLabel extends Model
{
    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'store_id', 'name', 'color', 'background_color', 'image_url', 'label_type', 'is_active',
    ];

    protected $casts = ['is_active' => 'boolean'];

    public function store()
    {
        return $this->belongsTo(Store::class);
    }

    public function products()
    {
        return $this->belongsToMany(Product::class, 'product_label_assignments', 'label_id', 'product_id');
    }
}
