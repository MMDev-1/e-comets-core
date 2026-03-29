<?php

namespace App\Models;

use App\Models\Concerns\EcometsModel;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StoreWebhook extends EcometsModel
{
    protected $fillable = [
        'store_id',
        'url',
        'events',
        'signing_secret',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'events' => 'array',
            'is_active' => 'boolean',
        ];
    }

    public function store(): BelongsTo
    {
        return $this->belongsTo(Store::class, 'store_id');
    }

    public function listensTo(string $event): bool
    {
        $ev = $this->events;
        if ($ev === null) {
            return true;
        }

        if ($ev === []) {
            return false;
        }

        return in_array($event, $ev, true) || in_array('*', $ev, true);
    }
}
