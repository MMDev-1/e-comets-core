<?php

namespace App\Actions\Checkout;

use App\Enums\OrderStatus;
use App\Jobs\FanOutOrderCreatedWebhooksJob;
use App\Jobs\SendOrderConfirmationJob;
use App\Models\AbandonedCart;
use App\Models\CheckoutSession;
use App\Models\Customer;
use App\Models\DiscountCode;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Store;
use App\Models\User;
use App\Services\Checkout\CheckoutCalculationService;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class PlaceOrderAction
{
    public function __construct(
        private readonly CheckoutCalculationService $checkout,
    ) {}

    /**
     * @param  array{
     *     items: list<array{product_id: string, variant_id?: ?string, quantity: int}>,
     *     shipping_method_id?: ?string,
     *     discount_code?: ?string,
     *     currency: string,
     *     customer: array{email: string, first_name?: ?string, last_name?: ?string, phone?: ?string},
     *     shipping_address?: ?array,
     *     billing_address?: ?array,
     *     notes?: ?string,
     *     payment_method?: ?string,
     *     idempotency_key?: ?string,
     * }  $data
     */
    public function execute(Store $store, array $data, ?User $user = null): Order
    {
        return DB::transaction(function () use ($store, $data, $user) {
            $checkoutSession = null;
            if (! empty($data['idempotency_key'])) {
                $sessionKey = hash('sha256', $store->id.'|'.$data['idempotency_key']);
                $checkoutSession = CheckoutSession::query()->firstOrCreate(
                    [
                        'store_id' => $store->id,
                        'session_key' => $sessionKey,
                    ],
                    [
                        'status' => 'pending',
                    ]
                );
                $checkoutSession = CheckoutSession::query()
                    ->whereKey($checkoutSession->id)
                    ->lockForUpdate()
                    ->firstOrFail();
                if ($checkoutSession->order_id !== null) {
                    return Order::query()->with(['items', 'store'])->findOrFail($checkoutSession->order_id);
                }
            }

            $items = $data['items'];
            $productIds = collect($items)->pluck('product_id')->unique()->values();
            $variantIds = collect($items)->pluck('variant_id')->filter()->unique()->values();

            Product::query()
                ->where('store_id', $store->id)
                ->whereIn('id', $productIds)
                ->lockForUpdate()
                ->get();

            if ($variantIds->isNotEmpty()) {
                ProductVariant::query()
                    ->whereIn('id', $variantIds)
                    ->lockForUpdate()
                    ->get();
            }

            $calc = $this->checkout->calculate(
                $store,
                $items,
                $data['shipping_method_id'] ?? null,
                $data['discount_code'] ?? null,
                $data['currency'],
            );

            if (! $calc['valid']) {
                throw ValidationException::withMessages([
                    'items' => $calc['errors'],
                ]);
            }

            $snapshot = $calc['calculation'];
            $customerPayload = $data['customer'];

            $customer = Customer::query()->firstOrCreate(
                [
                    'store_id' => $store->id,
                    'email' => $customerPayload['email'],
                ],
                [
                    'first_name' => $customerPayload['first_name'] ?? null,
                    'last_name' => $customerPayload['last_name'] ?? null,
                    'phone' => $customerPayload['phone'] ?? null,
                ]
            );

            if ($user !== null && ($customer->user_id === null || $customer->user_id === $user->id)) {
                $customer->user_id = $user->id;
                $customer->save();
            }

            $orderNumber = $this->allocateOrderNumber($store);

            $order = Order::query()->create([
                'store_id' => $store->id,
                'customer_id' => $customer->id,
                'order_number' => $orderNumber,
                'status' => OrderStatus::Pending,
                'subtotal' => $snapshot['subtotal'],
                'discount_amount' => $snapshot['discount_amount'],
                'shipping_amount' => $snapshot['shipping_amount'],
                'tax_amount' => $snapshot['tax_amount'],
                'total' => $snapshot['total'],
                'currency' => $snapshot['currency'],
                'shipping_address' => $data['shipping_address'] ?? null,
                'billing_address' => $data['billing_address'] ?? null,
                'notes' => $data['notes'] ?? null,
                'payment_method' => $data['payment_method'] ?? 'pending',
                'shipping_method_id' => $data['shipping_method_id'] ?? null,
            ]);

            foreach ($snapshot['line_items'] as $line) {
                $sku = $this->resolveSku($line['product_id'], $line['variant_id'] ?? null);

                OrderItem::query()->create([
                    'order_id' => $order->id,
                    'product_id' => $line['product_id'],
                    'variant_id' => $line['variant_id'] ?? null,
                    'name' => $line['name'],
                    'sku' => $sku,
                    'quantity' => $line['quantity'],
                    'unit_price' => $line['unit_price'],
                    'total' => $line['total'],
                ]);
            }

            $this->decrementInventory($store, $items);

            $customer->refresh();
            $customer->total_orders = ((int) $customer->total_orders) + 1;
            $customer->total_spent = (float) $customer->total_spent + (float) $order->total;
            $customer->save();

            if (! empty($data['discount_code']) && (float) $snapshot['discount_amount'] > 0) {
                $this->incrementDiscountUsage($store, (string) $data['discount_code']);
            }

            if ($checkoutSession !== null) {
                $checkoutSession->order_id = $order->id;
                $checkoutSession->status = 'completed';
                $checkoutSession->save();
            }

            AbandonedCart::query()
                ->where('store_id', $store->id)
                ->where('customer_email', strtolower($customerPayload['email']))
                ->update([
                    'recovered_at' => now(),
                    'is_active' => false,
                ]);

            $newOrderId = (string) $order->id;
            DB::afterCommit(function () use ($newOrderId): void {
                SendOrderConfirmationJob::dispatch($newOrderId);
                FanOutOrderCreatedWebhooksJob::dispatch($newOrderId);
            });

            return $order->load(['items', 'store']);
        });
    }

    private function allocateOrderNumber(Store $store): string
    {
        for ($i = 0; $i < 10; $i++) {
            $candidate = 'ORD-'.strtoupper(bin2hex(random_bytes(4)));
            $exists = Order::query()
                ->where('store_id', $store->id)
                ->where('order_number', $candidate)
                ->exists();
            if (! $exists) {
                return $candidate;
            }
        }

        throw new \RuntimeException('Could not allocate a unique order number.');
    }

    /**
     * @param  list<array{product_id: string, variant_id?: ?string, quantity: int}>  $items
     */
    private function decrementInventory(Store $store, array $items): void
    {
        foreach ($items as $row) {
            $product = Product::query()
                ->where('store_id', $store->id)
                ->where('id', $row['product_id'])
                ->first();

            if ($product === null || ! $product->track_quantity) {
                continue;
            }

            $qty = (int) $row['quantity'];

            if (! empty($row['variant_id'])) {
                ProductVariant::query()
                    ->where('id', $row['variant_id'])
                    ->where('product_id', $product->id)
                    ->decrement('quantity', $qty);
            } else {
                $product->decrement('quantity', $qty);
            }
        }
    }

    private function resolveSku(string $productId, ?string $variantId): ?string
    {
        if ($variantId !== null) {
            $v = ProductVariant::query()->find($variantId);

            return $v?->sku;
        }

        $p = Product::query()->find($productId);

        return $p?->sku;
    }

    private function incrementDiscountUsage(Store $store, string $code): void
    {
        $normalized = strtoupper(trim($code));

        DiscountCode::query()
            ->where('store_id', $store->id)
            ->whereRaw('UPPER(code) = ?', [$normalized])
            ->where('is_active', true)
            ->first()
            ?->increment('used_count');
    }
}
