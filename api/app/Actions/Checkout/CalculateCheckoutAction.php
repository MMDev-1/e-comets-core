<?php

namespace App\Actions\Checkout;

use App\Models\Store;
use App\Services\Checkout\CheckoutCalculationService;

final class CalculateCheckoutAction
{
    public function __construct(
        private readonly CheckoutCalculationService $checkout,
    ) {}

    /**
     * @param  array<int, array{product_id: string, variant_id?: ?string, quantity: int}>  $items
     * @return array{valid: bool, errors: list<string>, calculation: array<string, mixed>}
     */
    public function execute(
        Store $store,
        array $items,
        ?string $shippingMethodId,
        ?string $discountCode,
        string $currency,
    ): array {
        return $this->checkout->calculate($store, $items, $shippingMethodId, $discountCode, $currency);
    }
}
