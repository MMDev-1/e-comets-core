<?php

namespace App\Models;

use App\Models\Concerns\EcometsModel;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AiUsage extends EcometsModel
{
    protected $table = 'ai_usage';

    protected $fillable = [
        'store_id',
        'month_year',
        'requests_used',
        'requests_limit',
    ];

    protected function casts(): array
    {
        return [
            'requests_used' => 'integer',
            'requests_limit' => 'integer',
        ];
    }

    public function store(): BelongsTo
    {
        return $this->belongsTo(Store::class, 'store_id');
    }
}
