<?php

namespace App\Actions\Storefront;

use App\Models\Store;

final class ResolveActiveStoreBySlugAction
{
    public function execute(string $slug): Store
    {
        return Store::query()
            ->where('slug', $slug)
            ->where('is_active', true)
            ->firstOrFail();
    }
}
