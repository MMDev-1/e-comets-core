<?php

namespace App\Actions\Catalog;

use App\Models\Product;
use App\Models\ProductVariant;

final class CreateProductVariantAction
{
    /**
     * @param  array<string, mixed>  $payload
     */
    public function execute(Product $product, array $payload): ProductVariant
    {
        return ProductVariant::query()->create([
            ...$payload,
            'product_id' => $product->id,
        ]);
    }
}
