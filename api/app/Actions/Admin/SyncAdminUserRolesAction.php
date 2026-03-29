<?php

namespace App\Actions\Admin;

use App\Enums\AppRole;
use App\Models\User;
use App\Models\UserRole;
use Illuminate\Validation\ValidationException;

final class SyncAdminUserRolesAction
{
    /**
     * @param  list<string>  $roleValues
     */
    public function execute(User $actor, User $target, array $roleValues): User
    {
        $roles = collect($roleValues)
            ->unique()
            ->map(fn (string $r) => AppRole::from($r))
            ->values();

        if ($roles->isEmpty()) {
            throw ValidationException::withMessages([
                'roles' => ['At least one role is required.'],
            ]);
        }

        $adminCount = User::query()->whereHas('roles', fn ($q) => $q->where('role', AppRole::Admin))->count();
        if ($target->isAdmin() && ! $roles->contains(AppRole::Admin)) {
            if ($actor->id === $target->id) {
                throw ValidationException::withMessages([
                    'roles' => ['You cannot remove your own admin role.'],
                ]);
            }
            if ($adminCount <= 1) {
                throw ValidationException::withMessages([
                    'roles' => ['Cannot remove the last platform administrator.'],
                ]);
            }
        }

        UserRole::query()->where('user_id', $target->id)->delete();

        foreach ($roles as $role) {
            UserRole::query()->create([
                'user_id' => $target->id,
                'role' => $role,
            ]);
        }

        return $target->fresh()->load('roles');
    }
}
