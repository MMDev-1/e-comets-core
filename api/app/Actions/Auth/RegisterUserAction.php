<?php

namespace App\Actions\Auth;

use App\Enums\AppRole;
use App\Models\User;

final class RegisterUserAction
{
    public function __construct(
        private readonly AssignAppRoleAction $assignRole,
    ) {}

    /**
     * @param  array{name: string, email: string, password: string, role?: string}  $data
     */
    public function execute(array $data): User
    {
        $user = User::query()->create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => $data['password'],
        ]);

        $role = isset($data['role'])
            ? AppRole::tryFrom($data['role']) ?? AppRole::Merchant
            : AppRole::Merchant;

        $this->assignRole->execute($user, $role);

        return $user;
    }
}
