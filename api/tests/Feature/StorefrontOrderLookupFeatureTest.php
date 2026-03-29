<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Product;
use App\Models\ShippingMethod;
use App\Models\Store;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StorefrontOrderLookupFeatureTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @return array{store: Store, product: Product, order: Order}
     */
    private function seedPlacedOrder(): array
    {
        $user = User::factory()->create();
        $store = Store::query()->create([
            'owner_id' => $user->id,
            'name' => 'Lookup Store',
            'slug' => 'lookup-store',
            'is_active' => true,
        ]);

        $product = Product::query()->create([
            'store_id' => $store->id,
            'category_id' => null,
            'name' => 'Lookup Product',
            'slug' => 'lookup-product',
            'price' => 20.00,
            'quantity' => 10,
            'track_quantity' => false,
            'allow_backorder' => true,
            'is_active' => true,
        ]);

        ShippingMethod::query()->create([
            'store_id' => $store->id,
            'name' => 'Flat',
            'price' => 0,
            'is_active' => true,
        ]);

        $place = $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/orders", [
            'items' => [['product_id' => $product->id, 'quantity' => 1]],
            'customer' => ['email' => 'lookup@example.com'],
        ]);
        $place->assertStatus(201);

        $order = Order::query()->where('store_id', $store->id)->latest('created_at')->firstOrFail();

        return compact('store', 'product', 'order');
    }

    public function test_storefront_can_list_orders_by_email_when_store_matches(): void
    {
        ['store' => $store, 'order' => $order] = $this->seedPlacedOrder();

        $res = $this->getJson("/api/v1/storefront/stores/{$store->id}/orders/by-email?email=lookup@example.com");
        $res->assertStatus(200);
        $this->assertCount(1, $res->json('data'));
        $res->assertJsonPath('data.0.id', $order->id);
    }

    public function test_storefront_can_track_order_by_number_and_email(): void
    {
        ['store' => $store, 'order' => $order] = $this->seedPlacedOrder();

        $res = $this->getJson("/api/v1/storefront/stores/{$store->id}/orders/track/{$order->order_number}?email=lookup@example.com");
        $res->assertStatus(200);
        $res->assertJsonPath('data.order_number', $order->order_number);
    }

    public function test_storefront_track_requires_matching_email(): void
    {
        ['store' => $store, 'order' => $order] = $this->seedPlacedOrder();

        $this->getJson("/api/v1/storefront/stores/{$store->id}/orders/track/{$order->order_number}?email=other@example.com")
            ->assertStatus(404);
    }
}
