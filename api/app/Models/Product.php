<?php

namespace App\Models;

use App\Models\Concerns\EcometsModel;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends EcometsModel
{
    protected $fillable = [
        'store_id',
        'shopify_product_id',
        'category_id',
        'name',
        'slug',
        'description',
        'short_description',
        'price',
        'compare_at_price',
        'cost_price',
        'sku',
        'barcode',
        'quantity',
        'low_stock_threshold',
        'track_quantity',
        'allow_backorder',
        'weight',
        'images',
        'info_sections',
        'is_active',
        'is_featured',
        'meta_title',
        'meta_description',
        'tags',
        'seo_keywords',
        'countdown_ends_at',
        'countdown_text',
    ];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'compare_at_price' => 'decimal:2',
            'cost_price' => 'decimal:2',
            'weight' => 'decimal:3',
            'track_quantity' => 'boolean',
            'allow_backorder' => 'boolean',
            'is_active' => 'boolean',
            'is_featured' => 'boolean',
            'images' => 'array',
            'info_sections' => 'array',
            'tags' => 'array',
            'seo_keywords' => 'array',
            'countdown_ends_at' => 'datetime',
            'low_stock_threshold' => 'integer',
        ];
    }

    public function store(): BelongsTo
    {
        return $this->belongsTo(Store::class, 'store_id');
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class, 'category_id');
    }

    public function variants(): HasMany
    {
        return $this->hasMany(ProductVariant::class, 'product_id');
    }

    public function extraCategories(): BelongsToMany
    {
        return $this->belongsToMany(Category::class, 'product_categories', 'product_id', 'category_id');
    }
}
