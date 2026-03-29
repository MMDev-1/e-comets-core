<?php

namespace App\Models;

use App\Models\Concerns\EcometsModel;

class SubscriptionSetting extends EcometsModel
{
    protected $fillable = [
        'setting_key',
        'setting_value',
        'description',
    ];
}
