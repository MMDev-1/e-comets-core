<?php

namespace App\Policies;

use App\Models\Order;
use App\Models\User;
use App\Services\Tenancy\TenantAccessService;

class OrderPolicy
{
    public function __construct(
        private readonly TenantAccessService $tenantAccess,
    ) {}

    public function view(User $user, Order $order): bool
    {
        return $this->tenantAccess->canAccessStore($user, $order->store);
    }

    public function update(User $user, Order $order): bool
    {
        return $this->tenantAccess->canManageCatalog($user, $order->store);
    }
}
