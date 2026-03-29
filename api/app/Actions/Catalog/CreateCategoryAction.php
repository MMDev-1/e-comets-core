<?php

namespace App\Actions\Catalog;

use App\Models\Category;
use App\Models\Store;

final class CreateCategoryAction
{
    /**
     * @param  array<string, mixed>  $payload
     */
    public function execute(Store $store, array $payload): Category
    {
        if (array_key_exists('parent_id', $payload) && $payload['parent_id'] !== null) {
            $parent = Category::query()
                ->where('id', $payload['parent_id'])
                ->where('store_id', $store->id)
                ->first();
            if ($parent === null) {
                abort(422, 'parent_id must belong to this store.');
            }
        }

        return Category::query()->create([
            ...$payload,
            'store_id' => $store->id,
        ]);
    }
}
