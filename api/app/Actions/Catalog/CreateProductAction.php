<?php

namespace App\Actions\Catalog;

use App\Models\Product;
use App\Models\Store;

final class CreateProductAction
{
    /**
     * @param  array<string, mixed>  $data
     */
    public function execute(Store $store, array $data): Product
    {
        $categoryIds = $data['category_ids'] ?? null;
        unset($data['category_ids']);

        if (is_array($categoryIds) && count($categoryIds) > 0) {
            $categoryIds = array_values(array_unique($categoryIds));
            $found = $store->categories()->whereIn('id', $categoryIds)->count();
            if ($found !== count($categoryIds)) {
                abort(422, 'One or more categories do not belong to this store.');
            }
            $data['category_id'] = $categoryIds[0];
        } elseif (isset($data['category_id']) && $data['category_id'] !== null) {
            if (! $store->categories()->where('id', $data['category_id'])->exists()) {
                abort(422, 'Category does not belong to this store.');
            }
        }

        $product = Product::query()->create([
            ...$data,
            'store_id' => $store->id,
            'track_quantity' => $data['track_quantity'] ?? true,
            'allow_backorder' => $data['allow_backorder'] ?? false,
            'is_active' => $data['is_active'] ?? true,
            'is_featured' => $data['is_featured'] ?? false,
            'quantity' => $data['quantity'] ?? 0,
        ]);

        if (is_array($categoryIds) && count($categoryIds) > 0) {
            $product->extraCategories()->sync($categoryIds);
        }

        return $product->fresh()->load(['variants', 'category', 'extraCategories']);
    }
}
