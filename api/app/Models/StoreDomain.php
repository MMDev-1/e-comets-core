<?php

namespace App\Models;

use App\Models\Concerns\EcometsModel;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StoreDomain extends EcometsModel
{
    protected $fillable = [
        'store_id',
        'domain',
        'primary_domain',
        'redirect_enabled',
        'cloudflare_hostname_id',
        'ssl_provisioned',
        'ssl_status',
        'status',
        'verification_txt_name',
        'verification_txt_value',
        'verified_at',
    ];

    protected function casts(): array
    {
        return [
            'primary_domain' => 'boolean',
            'redirect_enabled' => 'boolean',
            'ssl_provisioned' => 'boolean',
            'verified_at' => 'datetime',
        ];
    }

    public function store(): BelongsTo
    {
        return $this->belongsTo(Store::class, 'store_id');
    }
}
