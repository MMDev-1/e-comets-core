<?php

namespace App\Services\Checkout;

use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\ShippingMethod;
use App\Models\Store;
use Illuminate\Support\Collection;

/**
 * Server-side checkout totals (replaces Supabase Edge Function calculate-checkout).
 */
final class CheckoutCalculationService
{
    public function __construct(
        private readonly DiscountCodeValidationService $discounts,
    ) {}

    /**
     * @param  array<int, array{product_id: string, variant_id?: ?string, quantity: int}>  $items
     * @return array{valid: bool, errors: list<string>, calculation: array<string, mixed>}
     */
    public function calculate(
        Store $store,
        array $items,
        ?string $shippingMethodId = null,
        ?string $discountCode = null,
        string $currency = 'USD',
    ): array {
        $errors = [];

        $productIds = collect($items)->pluck('product_id')->unique()->values();
        $variantIds = collect($items)->pluck('variant_id')->filter()->unique()->values();

        /** @var Collection<string, Product> $products */
        $products = Product::query()
            ->where('store_id', $store->id)
            ->whereIn('id', $productIds)
            ->get()
            ->keyBy('id');

        /** @var Collection<string, ProductVariant> $variants */
        $variants = $variantIds->isEmpty()
            ? collect()
            : ProductVariant::query()
                ->whereIn('id', $variantIds)
                ->get()
                ->keyBy('id');

        $lineItems = [];

        foreach ($items as $item) {
            $productId = $item['product_id'];
            $quantity = (int) $item['quantity'];
            $variantId = $item['variant_id'] ?? null;

            $product = $products->get($productId);

            if ($product === null) {
                $errors[] = "Product {$productId} not found";

                continue;
            }

            if (! $product->is_active) {
                $errors[] = "Product \"{$product->name}\" is not available";

                continue;
            }

            $unitPrice = (float) $product->price;
            $itemName = $product->name;
            $availableQuantity = (int) $product->quantity;
            $trackQuantity = (bool) $product->track_quantity;
            $allowBackorder = (bool) $product->allow_backorder;

            if ($variantId !== null) {
                $variant = $variants->get($variantId);

                if ($variant === null) {
                    $errors[] = "Variant {$variantId} not found for product \"{$product->name}\"";

                    continue;
                }

                if (! $variant->is_active) {
                    $errors[] = "Variant \"{$variant->name}\" for \"{$product->name}\" is not available";

                    continue;
                }

                if ($variant->product_id !== $product->id) {
                    $errors[] = "Variant \"{$variant->name}\" does not belong to product \"{$product->name}\"";

                    continue;
                }

                if ($variant->price !== null) {
                    $unitPrice = (float) $variant->price;
                }

                $availableQuantity = (int) $variant->quantity;
                $itemName = "{$product->name} - {$variant->name}";
            }

            if ($trackQuantity && ! $allowBackorder && $quantity > $availableQuantity) {
                $errors[] = "Only {$availableQuantity} units of \"{$itemName}\" available (requested: {$quantity})";

                continue;
            }

            $lineTotal = round($unitPrice * $quantity, 2);

            $lineItems[] = [
                'product_id' => $product->id,
                'variant_id' => $variantId,
                'name' => $itemName,
                'quantity' => $quantity,
                'unit_price' => $unitPrice,
                'total' => $lineTotal,
            ];
        }

        $subtotal = round(collect($lineItems)->sum('total'), 2);

        $shippingAmount = 0.0;
        $shippingMethodPayload = null;

        if ($shippingMethodId !== null) {
            $shipping = ShippingMethod::query()
                ->where('id', $shippingMethodId)
                ->where('store_id', $store->id)
                ->first();

            if ($shipping !== null && $shipping->is_active) {
                $shippingAmount = (float) $shipping->price;
                $shippingMethodPayload = [
                    'id' => $shipping->id,
                    'name' => $shipping->name,
                ];
            } else {
                $errors[] = 'Selected shipping method is not available';
            }
        }

        $discountAmount = 0.0;
        $discountInfo = null;

        if ($discountCode !== null && trim($discountCode) !== '') {
            $discountResult = $this->discounts->validate($store, $discountCode);

            if (! ($discountResult['valid'] ?? false)) {
                if (! empty($discountResult['error'])) {
                    $errors[] = (string) $discountResult['error'];
                }
            } else {
                $minimum = $discountResult['minimum_order'] ?? null;
                if ($minimum !== null && $subtotal < (float) $minimum) {
                    $errors[] = 'Minimum order of '.$minimum.' required for discount';
                } else {
                    $type = strtolower((string) ($discountResult['discount_type'] ?? ''));
                    $value = (float) ($discountResult['discount_value'] ?? 0);

                    $discountInfo = [
                        'code' => trim($discountCode),
                        'discount_type' => $discountResult['discount_type'],
                        'discount_value' => $value,
                    ];

                    if (in_array($type, ['percent', 'percentage'], true)) {
                        $discountAmount = round($subtotal * ($value / 100), 2);
                    } else {
                        $discountAmount = round(min($value, $subtotal), 2);
                    }
                }
            }
        }

        $taxAmount = 0.0;
        $total = round(max(0, $subtotal + $shippingAmount + $taxAmount - $discountAmount), 2);

        return [
            'valid' => $errors === [],
            'errors' => $errors,
            'calculation' => [
                'line_items' => $lineItems,
                'subtotal' => $subtotal,
                'shipping_amount' => $shippingAmount,
                'shipping_method' => $shippingMethodPayload,
                'discount_amount' => $discountAmount,
                'discount_info' => $discountInfo,
                'tax_amount' => $taxAmount,
                'total' => $total,
                'currency' => $currency,
            ],
        ];
    }
}
