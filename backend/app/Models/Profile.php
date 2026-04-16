<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Profile extends Model
{
    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'user_id',
        'email',
        'full_name',
        'avatar_url',
        'phone',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
