<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StoreDomain extends Model
{
    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'store_id',
        'domain',
        'status',
        'verified_at',
        'ssl_provisioned',
        'redirect_enabled',
        'primary_domain',
        'cloudflare_hostname_id',
        'ssl_status',
        'verification_txt_name',
        'verification_txt_value',
    ];

    protected $casts = [
        'verified_at'      => 'datetime',
        'ssl_provisioned'  => 'boolean',
        'redirect_enabled' => 'boolean',
        'primary_domain'   => 'boolean',
    ];

    public function store()
    {
        return $this->belongsTo(Store::class);
    }
}
