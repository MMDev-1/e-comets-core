<?php

namespace App\Models;

use App\Models\Concerns\EcometsModel;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PlatformSupportMessage extends EcometsModel
{
    public $timestamps = false;

    protected $fillable = [
        'ticket_id',
        'user_id',
        'from_admin',
        'body',
        'created_at',
    ];

    protected function casts(): array
    {
        return [
            'from_admin' => 'boolean',
            'created_at' => 'datetime',
        ];
    }

    public function ticket(): BelongsTo
    {
        return $this->belongsTo(PlatformSupportTicket::class, 'ticket_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
