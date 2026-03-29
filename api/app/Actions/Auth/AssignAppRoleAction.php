<?php

namespace App\Actions\Auth;

use App\Enums\AppRole;
use App\Models\User;
use App\Models\UserRole;

final class AssignAppRoleAction
{
    public function execute(User $user, AppRole $role): UserRole
    {
        return UserRole::query()->firstOrCreate(
            [
                'user_id' => $user->id,
                'role' => $role->value,
            ],
            []
        );
    }
}
