<?php

namespace App\Actions\Catalog;

use App\Models\Product;
use App\Models\Store;

final class UpdateProductAction
{
    /**
     * @param  array<string, mixed>  $data
     */
    public function execute(Store $store, Product $product, array $data): Product
    {
        $categoryIds = null;
        if (array_key_exists('category_ids', $data)) {
            $categoryIds = $data['category_ids'];
            unset($data['category_ids']);
            if (is_array($categoryIds)) {
                $categoryIds = array_values(array_unique(array_filter($categoryIds)));
                if ($categoryIds !== []) {
                    $found = $store->categories()->whereIn('id', $categoryIds)->count();
                    if ($found !== count($categoryIds)) {
                        abort(422, 'One or more categories do not belong to this store.');
                    }
                    $data['category_id'] = $categoryIds[0];
                } else {
                    $data['category_id'] = null;
                }
            }
        }

        if (array_key_exists('category_id', $data) && $data['category_id'] !== null) {
            $ok = $store->categories()->where('id', $data['category_id'])->exists();
            if (! $ok) {
                abort(422, 'Category does not belong to this store.');
            }
        }

        $product->update($data);

        if (is_array($categoryIds)) {
            if ($categoryIds === []) {
                $product->extraCategories()->detach();
            } else {
                $product->extraCategories()->sync($categoryIds);
            }
        }

        return $product->fresh()->load(['variants', 'category', 'extraCategories']);
    }
}
