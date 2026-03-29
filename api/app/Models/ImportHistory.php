<?php

namespace App\Models;

use App\Models\Concerns\EcometsModel;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ImportHistory extends EcometsModel
{
    protected $table = 'import_history';

    protected $fillable = [
        'store_id',
        'file_name',
        'status',
        'total_products',
        'imported',
        'updated',
        'skipped',
        'failed',
        'invalid_rows',
        'product_ids',
        'options',
        'started_at',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'product_ids' => 'array',
            'options' => 'array',
            'started_at' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    public function store(): BelongsTo
    {
        return $this->belongsTo(Store::class, 'store_id');
    }
}
