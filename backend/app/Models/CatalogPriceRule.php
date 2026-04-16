<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CatalogPriceRule extends Model
{
    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'store_id', 'name', 'description', 'discount_type', 'discount_value',
        'applies_to', 'category_ids', 'product_ids', 'min_quantity', 'priority',
        'starts_at', 'ends_at', 'is_active',
    ];

    protected $casts = [
        'discount_value' => 'decimal:2',
        'category_ids'   => 'array',
        'product_ids'    => 'array',
        'starts_at'      => 'datetime',
        'ends_at'        => 'datetime',
        'is_active'      => 'boolean',
    ];

    public function store()
    {
        return $this->belongsTo(Store::class);
    }
}
