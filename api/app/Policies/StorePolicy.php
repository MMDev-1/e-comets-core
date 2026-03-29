<?php

namespace App\Policies;

use App\Models\Store;
use App\Models\User;
use App\Services\Tenancy\TenantAccessService;

class StorePolicy
{
    public function __construct(
        private readonly TenantAccessService $tenantAccess,
    ) {}

    public function view(User $user, Store $store): bool
    {
        return $this->tenantAccess->canAccessStore($user, $store);
    }

    public function update(User $user, Store $store): bool
    {
        return $this->tenantAccess->canAccessStore($user, $store, 'edit');
    }

    public function delete(User $user, Store $store): bool
    {
        return $store->owner_id === $user->id || $user->isAdmin();
    }

    public function manageStaff(User $user, Store $store): bool
    {
        return $this->tenantAccess->canAccessStore($user, $store, 'admin');
    }

    public function manageCatalog(User $user, Store $store): bool
    {
        return $this->tenantAccess->canManageCatalog($user, $store);
    }
}
