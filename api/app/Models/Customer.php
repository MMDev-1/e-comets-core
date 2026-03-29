<?php

namespace App\Models;

use App\Models\Concerns\EcometsModel;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Customer extends EcometsModel
{
    protected $fillable = [
        'store_id',
        'user_id',
        'email',
        'first_name',
        'last_name',
        'phone',
        'accepts_marketing',
        'total_orders',
        'total_spent',
        'notes',
        'tags',
    ];

    protected function casts(): array
    {
        return [
            'accepts_marketing' => 'boolean',
            'total_spent' => 'decimal:2',
            'tags' => 'array',
        ];
    }

    public function store(): BelongsTo
    {
        return $this->belongsTo(Store::class, 'store_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class, 'customer_id');
    }
}
