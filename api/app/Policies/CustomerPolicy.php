<?php

namespace App\Policies;

use App\Models\Customer;
use App\Models\User;
use App\Services\Tenancy\TenantAccessService;

class CustomerPolicy
{
    public function __construct(
        private readonly TenantAccessService $tenantAccess,
    ) {}

    public function view(User $user, Customer $customer): bool
    {
        return $this->tenantAccess->canAccessStore($user, $customer->store);
    }
}
