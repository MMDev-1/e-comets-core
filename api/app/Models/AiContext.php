<?php

namespace App\Models;

use App\Models\Concerns\EcometsModel;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AiContext extends EcometsModel
{
    protected $fillable = [
        'store_id',
        'brand_name',
        'brand_tone',
        'industry',
        'target_audience',
        'keywords',
        'forbidden_words',
        'language',
        'seo_guidelines',
        'color_palette',
        'custom_instructions',
    ];

    protected function casts(): array
    {
        return [
            'keywords' => 'array',
            'forbidden_words' => 'array',
            'color_palette' => 'array',
        ];
    }

    public function store(): BelongsTo
    {
        return $this->belongsTo(Store::class, 'store_id');
    }
}
