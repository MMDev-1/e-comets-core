<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Product extends Model
{
    use HasFactory;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'store_id', 'category_id', 'name', 'slug', 'description',
        'short_description', 'price', 'compare_at_price', 'cost_price',
        'sku', 'barcode', 'quantity', 'track_quantity', 'allow_backorder',
        'weight', 'images', 'info_sections', 'is_active', 'is_featured',
        'meta_title', 'meta_description', 'tags', 'countdown_ends_at', 'countdown_text',
    ];

    protected $casts = [
        'price'             => 'decimal:2',
        'compare_at_price'  => 'decimal:2',
        'cost_price'        => 'decimal:2',
        'weight'            => 'decimal:3',
        'images'            => 'array',
        'info_sections'     => 'array',
        'tags'              => 'array',
        'is_active'         => 'boolean',
        'is_featured'       => 'boolean',
        'track_quantity'    => 'boolean',
        'allow_backorder'   => 'boolean',
        'countdown_ends_at' => 'datetime',
    ];

    public function store()
    {
        return $this->belongsTo(Store::class);
    }

    public function primaryCategory()
    {
        return $this->belongsTo(Category::class, 'category_id');
    }

    public function categories()
    {
        return $this->belongsToMany(Category::class, 'product_categories');
    }

    public function variants()
    {
        return $this->hasMany(ProductVariant::class);
    }

    public function labels()
    {
        return $this->belongsToMany(ProductLabel::class, 'product_label_assignments', 'product_id', 'label_id');
    }

    public function relatedProducts()
    {
        return $this->belongsToMany(
            Product::class,
            'related_products',
            'product_id',
            'related_product_id'
        )->withPivot('relation_type', 'sort_order');
    }

    public function orderItems()
    {
        return $this->hasMany(OrderItem::class);
    }

    // Helper: effective price considering catalog price rules
    public function getEffectivePrice(): float
    {
        return (float) $this->price;
    }
}
