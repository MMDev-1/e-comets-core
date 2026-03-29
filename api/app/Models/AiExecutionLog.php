<?php

namespace App\Models;

use App\Models\Concerns\EcometsModel;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AiExecutionLog extends EcometsModel
{
    protected $table = 'ai_execution_log';

    public $timestamps = false;

    protected $fillable = [
        'store_id',
        'user_id',
        'prompt_template_id',
        'function_name',
        'input_tokens',
        'output_tokens',
        'total_tokens',
        'model',
        'request_payload',
        'response_content',
        'response_valid',
        'validation_errors',
        'execution_time_ms',
        'cost_estimate',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'request_payload' => 'array',
            'validation_errors' => 'array',
            'response_valid' => 'boolean',
            'cost_estimate' => 'decimal:6',
            'created_at' => 'datetime',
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
}
