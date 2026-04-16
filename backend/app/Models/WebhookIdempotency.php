<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WebhookIdempotency extends Model
{
    protected $table = 'webhook_idempotency';

    protected $keyType   = 'string';
    public $incrementing = false;

    protected $fillable = [
        'id',
        'store_id',
        'idempotency_key',
        'status',
        'response_code',
        'response_body',
        'sent_at',
    ];

    protected $casts = [
        'sent_at' => 'datetime',
    ];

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
