<?php

namespace App\Actions\Store;

use App\Models\Store;

final class UpdateStoreAction
{
    /**
     * @param  array<string, mixed>  $payload
     */
    public function execute(Store $store, array $payload): Store
    {
        $store->fill($payload);
        $store->save();

        return $store->fresh();
    }
}
