<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class UserStoreAccess extends Model
{
    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = ['user_id', 'store_id', 'access_level', 'granted_by'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function store()
    {
        return $this->belongsTo(Store::class);
    }
}
