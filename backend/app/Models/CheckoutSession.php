<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class CheckoutSession extends Model
{
    protected $keyType   = 'string';
    public $incrementing = false;

    protected $fillable = [
        'id',
        'store_id',
        'session_key',
        'status',
        'order_id',
        'payload',
    ];

    protected $casts = [
        'payload' => 'array',
    ];

    // ─── Relationships ─────────────────────────────────────────────────────

    public function store(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(Store::class);
    }

    public function order(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    protected static function boot(): void
    {
        parent::boot();

        static::creating(function (self $model) {
            if (empty($model->id)) {
                $model->id = (string) \Illuminate\Support\Str::uuid();
            }
        });
    }
}
