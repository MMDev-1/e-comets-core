<?php

namespace App\Services;

use App\Models\Store;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderStatusHistory;
use App\Models\Customer;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\DiscountCode;
use App\Models\CheckoutSession;
use App\Models\AbandonedCart;
use App\Jobs\SendOrderEmail;
use App\Jobs\CheckLowStock;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CheckoutService
{
    /**
     * Calculate order totals (shipping, discount, tax).
     * Mirrors calculate-checkout edge function logic.
     */
    public function calculate(Store $store, array $data): array
    {
        $items          = $data['items'];
        $shippingId     = $data['shipping_method_id'] ?? null;
        $discountCode   = $data['discount_code'] ?? null;

        $subtotal = 0;
        $lineItems = [];

        foreach ($items as $item) {
            $product  = Product::where('id', $item['product_id'])->where('store_id', $store->id)->firstOrFail();
            $variant  = !empty($item['variant_id']) ? ProductVariant::find($item['variant_id']) : null;

            $price    = $variant ? ($variant->price ?? $product->price) : $product->price;
            $qty      = (int) $item['quantity'];
            $total    = $price * $qty;

            $subtotal += $total;
            $lineItems[] = [
                'product_id' => $product->id,
                'variant_id' => $variant?->id,
                'name'       => $product->name . ($variant ? " - {$variant->name}" : ''),
                'sku'        => $variant?->sku ?? $product->sku,
                'quantity'   => $qty,
                'unit_price' => $price,
                'total'      => $total,
                'in_stock'   => $variant ? $variant->quantity >= $qty : $product->quantity >= $qty,
            ];
        }

        // Check stock
        $outOfStock = array_filter($lineItems, fn($i) => !$i['in_stock']);
        if (!empty($outOfStock)) {
            $names = implode(', ', array_column($outOfStock, 'name'));
            throw new \RuntimeException("Insufficient stock for: {$names}");
        }

        // Shipping
        $shippingAmount = 0;
        $shippingMethod = null;
        if ($shippingId) {
            $shippingMethod = $store->shippingMethods()->find($shippingId);
            $shippingAmount = $shippingMethod ? (float) $shippingMethod->price : 0;
        }

        // Discount
        $discountAmount = 0;
        $discountInfo   = null;
        if ($discountCode) {
            $discount = $store->discountCodes()
                ->where('code', strtoupper($discountCode))
                ->where('is_active', true)
                ->where(fn($q) => $q->whereNull('ends_at')->orWhere('ends_at', '>', now()))
                ->where(fn($q) => $q->whereNull('starts_at')->orWhere('starts_at', '<=', now()))
                ->first();

            if ($discount) {
                if ($discount->minimum_order && $subtotal < $discount->minimum_order) {
                    throw new \RuntimeException("Minimum order of {$discount->minimum_order} required for this discount.");
                }
                if ($discount->max_uses && $discount->used_count >= $discount->max_uses) {
                    throw new \RuntimeException("Discount code has reached its usage limit.");
                }

                $discountAmount = $discount->discount_type === 'percentage'
                    ? round($subtotal * ($discount->discount_value / 100), 2)
                    : min($discount->discount_value, $subtotal);

                $discountInfo = $discount;
            }
        }

        $taxAmount = 0; // Tax can be calculated here based on region
        $total     = max(0, $subtotal + $shippingAmount - $discountAmount + $taxAmount);

        return [
            'items'           => $lineItems,
            'subtotal'        => round($subtotal, 2),
            'shipping_amount' => round($shippingAmount, 2),
            'discount_amount' => round($discountAmount, 2),
            'tax_amount'      => round($taxAmount, 2),
            'total'           => round($total, 2),
            'shipping_method' => $shippingMethod,
            'discount'        => $discountInfo ? ['code' => $discountInfo->code, 'type' => $discountInfo->discount_type, 'value' => $discountInfo->discount_value] : null,
            'currency'        => 'USD',
        ];
    }

    /**
     * Atomically create an order with stock validation and idempotency.
     * Mirrors create_order_atomic PostgreSQL function.
     */
    public function createOrder(Store $store, array $data): Order
    {
        // Idempotency check
        $sessionKey = $data['session_key'];
        $existing   = \App\Models\CheckoutSession::where('store_id', $store->id)
            ->where('session_key', $sessionKey)
            ->where('status', 'completed')
            ->first();

        if ($existing?->order_id) {
            return Order::find($existing->order_id);
        }

        return DB::transaction(function () use ($store, $data, $sessionKey) {
            // Re-calculate to prevent client-side tampering
            $calc    = $this->calculate($store, $data);
            $address = $data['shipping_address'];

            // Find or create customer
            $customer = Customer::updateOrCreate(
                ['store_id' => $store->id, 'email' => $address['email']],
                [
                    'first_name' => $address['first_name'],
                    'last_name'  => $address['last_name'],
                    'phone'      => $address['phone'] ?? null,
                ]
            );

            // Generate unique order number
            $orderNumber = $this->generateOrderNumber($store->id);

            // Create order
            $order = Order::create([
                'store_id'           => $store->id,
                'customer_id'        => $customer->id,
                'order_number'       => $orderNumber,
                'status'             => 'pending',
                'subtotal'           => $calc['subtotal'],
                'discount_amount'    => $calc['discount_amount'],
                'shipping_amount'    => $calc['shipping_amount'],
                'tax_amount'         => $calc['tax_amount'],
                'total'              => $calc['total'],
                'currency'           => 'USD',
                'shipping_address'   => $address,
                'payment_method'     => $data['payment_method'],
                'shipping_method_id' => $data['shipping_method_id'] ?? null,
                'notes'              => $data['notes'] ?? null,
            ]);

            // Create order items and decrement stock
            foreach ($calc['items'] as $item) {
                OrderItem::create([
                    'order_id'   => $order->id,
                    'product_id' => $item['product_id'],
                    'variant_id' => $item['variant_id'],
                    'name'       => $item['name'],
                    'sku'        => $item['sku'],
                    'quantity'   => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'total'      => $item['total'],
                ]);

                // Decrement stock with lock to prevent race conditions
                if (!empty($item['variant_id'])) {
                    ProductVariant::lockForUpdate()
                        ->where('id', $item['variant_id'])
                        ->decrement('quantity', $item['quantity']);
                } else {
                    Product::lockForUpdate()
                        ->where('id', $item['product_id'])
                        ->decrement('quantity', $item['quantity']);
                }
            }

            // Initial status history
            OrderStatusHistory::create(['order_id' => $order->id, 'status' => 'pending']);

            // Use discount code
            if ($calc['discount']) {
                $store->discountCodes()->where('code', $calc['discount']['code'])->increment('used_count');
            }

            // Update customer totals
            $customer->increment('total_orders');
            $customer->increment('total_spent', $calc['total']);

            // Mark checkout session as completed
            \App\Models\CheckoutSession::updateOrCreate(
                ['store_id' => $store->id, 'session_key' => $sessionKey],
                ['status' => 'completed', 'order_id' => $order->id]
            );

            // Dispatch async jobs
            SendOrderEmail::dispatch($order->id);
            CheckLowStock::dispatch($store->id);

            return $order;
        });
    }

    private function generateOrderNumber(string $storeId): string
    {
        do {
            $number = 'ORD-' . strtoupper(Str::random(8));
        } while (Order::where('store_id', $storeId)->where('order_number', $number)->exists());

        return $number;
    }
}
