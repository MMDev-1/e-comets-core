<?php

namespace App\Services\Checkout;

use App\Models\DiscountCode;
use App\Models\Store;
use Illuminate\Support\Carbon;

/**
 * Replaces Supabase validate_discount_code RPC.
 */
final class DiscountCodeValidationService
{
    /**
     * @return array{valid: bool, error?: string, discount_type?: string, discount_value?: float, minimum_order?: ?float}
     */
    public function validate(Store $store, string $code): array
    {
        $normalized = strtoupper(trim($code));

        $discount = DiscountCode::query()
            ->where('store_id', $store->id)
            ->whereRaw('UPPER(code) = ?', [$normalized])
            ->where('is_active', true)
            ->first();

        if ($discount === null) {
            return ['valid' => false, 'error' => 'Invalid or expired code'];
        }

        $now = Carbon::now();
        if ($discount->starts_at && $now->lt($discount->starts_at)) {
            return ['valid' => false, 'error' => 'Invalid or expired code'];
        }
        if ($discount->ends_at && $now->gt($discount->ends_at)) {
            return ['valid' => false, 'error' => 'Invalid or expired code'];
        }
        if ($discount->max_uses !== null && $discount->used_count >= $discount->max_uses) {
            return ['valid' => false, 'error' => 'Invalid or expired code'];
        }

        return [
            'valid' => true,
            'discount_type' => $discount->discount_type,
            'discount_value' => (float) $discount->discount_value,
            'minimum_order' => $discount->minimum_order !== null ? (float) $discount->minimum_order : null,
        ];
    }
}
