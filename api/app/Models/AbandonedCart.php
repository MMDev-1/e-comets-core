<?php

namespace App\Models;

use App\Models\Concerns\EcometsModel;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AbandonedCart extends EcometsModel
{
    protected $fillable = [
        'store_id',
        'customer_email',
        'customer_name',
        'cart_items',
        'cart_total',
        'currency',
        'reminder_sent_at',
        'reminder_count',
        'recovered_at',
        'order_id',
        'session_id',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'cart_items' => 'array',
            'cart_total' => 'decimal:2',
            'reminder_sent_at' => 'datetime',
            'recovered_at' => 'datetime',
            'is_active' => 'boolean',
            'reminder_count' => 'integer',
        ];
    }

    public function store(): BelongsTo
    {
        return $this->belongsTo(Store::class, 'store_id');
    }
}
