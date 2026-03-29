<?php

namespace App\Models;

use App\Enums\AppRole;
use App\Models\Concerns\EcometsModel;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserRole extends EcometsModel
{
    protected $fillable = [
        'user_id',
        'role',
    ];

    protected function casts(): array
    {
        return [
            'role' => AppRole::class,
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
