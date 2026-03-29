<?php

namespace Tests\Feature;

use App\Mail\OrderConfirmationMail;
use App\Models\Customer;
use App\Models\DiscountCode;
use App\Models\Order;
use App\Models\Product;
use App\Models\ShippingMethod;
use App\Models\Store;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class PlaceOrderFeatureTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @return array{store: Store, product: Product, shipping: ShippingMethod}
     */
    private function seedCheckout(): array
    {
        $user = User::factory()->create();

        $store = Store::query()->create([
            'owner_id' => $user->id,
            'name' => 'Order Store',
            'slug' => 'order-store',
            'is_active' => true,
        ]);

        $product = Product::query()->create([
            'store_id' => $store->id,
            'category_id' => null,
            'name' => 'Stocked',
            'slug' => 'stocked',
            'price' => 25.00,
            'quantity' => 5,
            'track_quantity' => true,
            'allow_backorder' => false,
            'is_active' => true,
        ]);

        $shipping = ShippingMethod::query()->create([
            'store_id' => $store->id,
            'name' => 'Flat',
            'price' => 5.00,
            'is_active' => true,
        ]);

        return compact('store', 'product', 'shipping');
    }

    public function test_place_order_persists_order_items_customer_and_stock(): void
    {
        Mail::fake();

        ['store' => $store, 'product' => $product, 'shipping' => $shipping] = $this->seedCheckout();

        $response = $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/orders", [
            'items' => [
                ['product_id' => $product->id, 'quantity' => 2],
            ],
            'shipping_method_id' => $shipping->id,
            'customer' => [
                'email' => 'buyer@example.com',
                'first_name' => 'Buy',
                'last_name' => 'Er',
            ],
        ]);

        $response->assertStatus(201);
        $this->assertEqualsWithDelta(55.0, (float) $response->json('data.total'), 0.01);

        $order = Order::query()->where('store_id', $store->id)->firstOrFail();
        $this->assertSame(1, $order->items()->count());
        $this->assertSame(2, (int) $order->items()->first()->quantity);
        $this->assertSame('buyer@example.com', $order->customer?->email);

        $customer = Customer::query()->where('store_id', $store->id)->where('email', 'buyer@example.com')->first();
        $this->assertNotNull($customer);
        $this->assertSame(1, (int) $customer->total_orders);
        $this->assertEqualsWithDelta(55.0, (float) $customer->total_spent, 0.01);

        $product->refresh();
        $this->assertSame(3, (int) $product->quantity);

        Mail::assertSent(OrderConfirmationMail::class, function (OrderConfirmationMail $mail): bool {
            return $mail->order->customer?->email === 'buyer@example.com';
        });
    }

    public function test_place_order_increments_discount_used_count_when_applied(): void
    {
        Mail::fake();

        ['store' => $store, 'product' => $product] = $this->seedCheckout();

        $discount = DiscountCode::query()->create([
            'store_id' => $store->id,
            'code' => 'TENOFF',
            'discount_type' => 'fixed',
            'discount_value' => 10,
            'used_count' => 0,
            'is_active' => true,
        ]);

        $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/orders", [
            'items' => [
                ['product_id' => $product->id, 'quantity' => 1],
            ],
            'discount_code' => 'tenoff',
            'customer' => [
                'email' => 'd@example.com',
            ],
        ])->assertStatus(201);

        $discount->refresh();
        $this->assertSame(1, (int) $discount->used_count);

        Mail::assertSent(OrderConfirmationMail::class, function (OrderConfirmationMail $mail): bool {
            return $mail->order->customer?->email === 'd@example.com';
        });
    }

    public function test_place_order_returns_422_when_cart_invalid(): void
    {
        Mail::fake();

        ['store' => $store, 'product' => $product] = $this->seedCheckout();

        $response = $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/orders", [
            'items' => [
                ['product_id' => $product->id, 'quantity' => 99],
            ],
            'customer' => [
                'email' => 'x@example.com',
            ],
        ]);

        $response->assertStatus(422);
        $this->assertSame(0, Order::query()->where('store_id', $store->id)->count());

        Mail::assertNothingSent();
    }

    public function test_place_order_idempotency_returns_same_order(): void
    {
        Mail::fake();

        ['store' => $store, 'product' => $product] = $this->seedCheckout();

        $body = [
            'items' => [
                ['product_id' => $product->id, 'quantity' => 1],
            ],
            'customer' => [
                'email' => 'idem@example.com',
            ],
            'idempotency_key' => 'pay-attempt-1',
        ];

        $first = $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/orders", $body);
        $first->assertStatus(201);
        $id1 = $first->json('data.id');

        $second = $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/orders", $body);
        $second->assertStatus(201);
        $this->assertSame($id1, $second->json('data.id'));

        $this->assertSame(1, Order::query()->where('store_id', $store->id)->count());
        $product->refresh();
        $this->assertSame(4, (int) $product->quantity);

        Mail::assertSentTimes(OrderConfirmationMail::class, 1);
    }

    public function test_place_order_inactive_store_returns_404(): void
    {
        Mail::fake();

        ['store' => $store, 'product' => $product] = $this->seedCheckout();
        $store->update(['is_active' => false]);

        $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/orders", [
            'items' => [
                ['product_id' => $product->id, 'quantity' => 1],
            ],
            'customer' => [
                'email' => 'x@example.com',
            ],
        ])->assertStatus(404);

        Mail::assertNothingSent();
    }
}
