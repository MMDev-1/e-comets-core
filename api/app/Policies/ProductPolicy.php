<?php

namespace App\Policies;

use App\Enums\AppRole;
use App\Models\Product;
use App\Models\User;
use App\Services\Tenancy\TenantAccessService;

class ProductPolicy
{
    public function __construct(
        private readonly TenantAccessService $tenantAccess,
    ) {}

    public function view(User $user, Product $product): bool
    {
        return $this->tenantAccess->canAccessStore($user, $product->store);
    }

    public function create(User $user): bool
    {
        return $user->isAdmin() || $user->hasAppRole(AppRole::Merchant);
    }

    public function update(User $user, Product $product): bool
    {
        return $this->tenantAccess->canManageCatalog($user, $product->store);
    }

    public function delete(User $user, Product $product): bool
    {
        return $this->tenantAccess->canManageCatalog($user, $product->store);
    }
}
