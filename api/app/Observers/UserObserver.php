<?php

namespace App\Observers;

use App\Models\Profile;
use App\Models\User;

class UserObserver
{
    public function created(User $user): void
    {
        Profile::query()->create([
            'user_id' => $user->id,
            'email' => $user->email,
            'full_name' => $user->name,
        ]);
    }
}
