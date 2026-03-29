<?php

namespace App\Actions\Checkout;

use App\Models\Store;
use App\Services\Checkout\DiscountCodeValidationService;

final class ValidateDiscountCodeAction
{
    public function __construct(
        private readonly DiscountCodeValidationService $discounts,
    ) {}

    /**
     * @return array{valid: bool, error?: string, discount_type?: string, discount_value?: float, minimum_order?: ?float}
     */
    public function execute(Store $store, string $code): array
    {
        return $this->discounts->validate($store, $code);
    }
}
