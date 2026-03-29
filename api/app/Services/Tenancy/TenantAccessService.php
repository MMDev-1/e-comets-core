<?php

namespace App\Services\Tenancy;

use App\Enums\AppRole;
use App\Models\Store;
use App\Models\User;

/**
 * Replaces Supabase RLS patterns: store ownership, staff grants, and platform admin.
 */
final class TenantAccessService
{
    public function canAccessStore(User $user, Store $store, ?string $minAccess = null): bool
    {
        if ($user->isAdmin()) {
            return true;
        }

        if ($store->owner_id === $user->id) {
            return true;
        }

        $grant = $store->staffAccess()->where('user_id', $user->id)->first();
        if ($grant === null) {
            return false;
        }

        if ($minAccess === null) {
            return true;
        }

        return $this->accessRank($grant->access_level) >= $this->accessRank($minAccess);
    }

    public function canManageCatalog(User $user, Store $store): bool
    {
        if ($user->isAdmin()) {
            return true;
        }

        if ($store->owner_id === $user->id) {
            return true;
        }

        $grant = $store->staffAccess()->where('user_id', $user->id)->first();

        return $grant && in_array($grant->access_level, ['edit', 'admin'], true);
    }

    public function assertMerchantOrAdmin(User $user): void
    {
        if ($user->isAdmin()) {
            return;
        }

        if (! $user->hasAppRole(AppRole::Merchant)) {
            abort(403, 'Merchant or admin role required.');
        }
    }

    private function accessRank(string $level): int
    {
        return match ($level) {
            'admin' => 3,
            'edit' => 2,
            'view' => 1,
            default => 0,
        };
    }
}
