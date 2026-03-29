<?php

namespace App\Models;

use App\Models\Concerns\EcometsModel;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PlatformSupportTicket extends EcometsModel
{
    protected $fillable = [
        'from_email',
        'subject',
        'body',
        'status',
    ];

    public function messages(): HasMany
    {
        return $this->hasMany(PlatformSupportMessage::class, 'ticket_id')->orderBy('created_at');
    }
}
