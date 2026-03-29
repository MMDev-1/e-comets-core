<?php

namespace App\Actions\Catalog;

use App\Models\ProductVariant;

final class UpdateProductVariantAction
{
    /**
     * @param  array<string, mixed>  $payload
     */
    public function execute(ProductVariant $variant, array $payload): ProductVariant
    {
        $variant->fill($payload);
        $variant->save();

        return $variant->fresh();
    }
}
