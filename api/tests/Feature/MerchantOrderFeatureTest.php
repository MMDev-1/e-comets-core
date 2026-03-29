<?php

namespace Tests\Feature;

use App\Jobs\SendOrderStatusUpdatedJob;
use App\Models\Order;
use App\Models\OrderStatusHistory;
use App\Models\Product;
use App\Models\ShippingMethod;
use App\Models\Store;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Bus;
use Tests\TestCase;

class MerchantOrderFeatureTest extends TestCase
{
    use RefreshDatabase;

    private function registerAndGetToken(array $payload): string
    {
        $response = $this->postJson('/api/v1/auth/register', $payload);
        $response->assertStatus(201);

        return $response->json('token');
    }

    /**
     * @return array{token: string, store: Store, product: Product}
     */
    private function seedMerchantStoreWithProduct(): array
    {
        $token = $this->registerAndGetToken([
            'name' => 'Merchant',
            'email' => 'mo@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'merchant',
        ]);

        $storeRes = $this->postJson('/api/v1/merchant/stores', [
            'name' => 'Shop',
            'slug' => 'shop-orders',
            'theme' => 'fashion',
        ], ['Authorization' => "Bearer {$token}"]);
        $storeRes->assertStatus(201);
        $storeId = $storeRes->json('data.id');
        $store = Store::query()->findOrFail($storeId);

        $productRes = $this->postJson(
            "/api/v1/merchant/stores/{$storeId}/products",
            [
                'name' => 'Item',
                'slug' => 'item',
                'price' => 10,
                'quantity' => 10,
                'is_active' => true,
            ],
            ['Authorization' => "Bearer {$token}"]
        );
        $productRes->assertStatus(201);
        $product = Product::query()->findOrFail($productRes->json('data.id'));

        return compact('token', 'store', 'product');
    }

    public function test_merchant_can_list_and_update_order_status(): void
    {
        ['token' => $token, 'store' => $store, 'product' => $product] = $this->seedMerchantStoreWithProduct();

        ShippingMethod::query()->create([
            'store_id' => $store->id,
            'name' => 'S',
            'price' => 0,
            'is_active' => true,
        ]);

        $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/orders", [
            'items' => [['product_id' => $product->id, 'quantity' => 1]],
            'customer' => ['email' => 'buyer@example.com'],
        ])->assertStatus(201);

        Auth::guard('sanctum')->forgetUser();

        $list = $this->getJson("/api/v1/merchant/stores/{$store->id}/orders", [
            'Authorization' => "Bearer {$token}",
        ]);
        $list->assertStatus(200);
        $this->assertCount(1, $list->json('data'));
        $orderId = $list->json('data.0.id');

        $detail = $this->getJson("/api/v1/merchant/stores/{$store->id}/orders/{$orderId}", [
            'Authorization' => "Bearer {$token}",
        ]);
        $detail->assertStatus(200)->assertJsonPath('data.status', 'pending');

        Auth::guard('sanctum')->forgetUser();

        $patch = $this->patchJson(
            "/api/v1/merchant/stores/{$store->id}/orders/{$orderId}",
            ['status' => 'processing', 'status_note' => 'Paid verified'],
            ['Authorization' => "Bearer {$token}"]
        );
        $patch->assertStatus(200)->assertJsonPath('data.status', 'processing');
        $patch->assertJsonPath('data.status_history.0.status', 'processing');
        $patch->assertJsonPath('data.status_history.0.notes', 'Paid verified');

        $this->assertSame('processing', Order::query()->find($orderId)?->status->value);
        $this->assertSame(1, OrderStatusHistory::query()->where('order_id', $orderId)->count());
    }

    public function test_merchant_status_update_dispatches_customer_notification_job(): void
    {
        Bus::fake();

        ['token' => $token, 'store' => $store, 'product' => $product] = $this->seedMerchantStoreWithProduct();

        ShippingMethod::query()->create([
            'store_id' => $store->id,
            'name' => 'S',
            'price' => 0,
            'is_active' => true,
        ]);

        $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/orders", [
            'items' => [['product_id' => $product->id, 'quantity' => 1]],
            'customer' => ['email' => 'buyer-status-mail@example.com'],
        ])->assertStatus(201);

        Auth::guard('sanctum')->forgetUser();

        $list = $this->getJson("/api/v1/merchant/stores/{$store->id}/orders", [
            'Authorization' => "Bearer {$token}",
        ]);
        $orderId = $list->json('data.0.id');

        $this->patchJson(
            "/api/v1/merchant/stores/{$store->id}/orders/{$orderId}",
            ['status' => 'shipped', 'status_note' => 'On the way'],
            ['Authorization' => "Bearer {$token}"]
        )->assertStatus(200);

        Bus::assertDispatched(SendOrderStatusUpdatedJob::class, function (SendOrderStatusUpdatedJob $job) use ($orderId): bool {
            return $job->orderId === $orderId
                && $job->previousStatus === 'pending'
                && $job->statusNote === 'On the way';
        });
    }

    public function test_merchant_idempotent_status_patch_does_not_dispatch_status_job(): void
    {
        ['token' => $token, 'store' => $store, 'product' => $product] = $this->seedMerchantStoreWithProduct();

        ShippingMethod::query()->create([
            'store_id' => $store->id,
            'name' => 'S',
            'price' => 0,
            'is_active' => true,
        ]);

        $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/orders", [
            'items' => [['product_id' => $product->id, 'quantity' => 1]],
            'customer' => ['email' => 'buyer-same@example.com'],
        ])->assertStatus(201);

        Auth::guard('sanctum')->forgetUser();

        $orderId = $this->getJson("/api/v1/merchant/stores/{$store->id}/orders", [
            'Authorization' => "Bearer {$token}",
        ])->json('data.0.id');

        Bus::fake();

        $this->patchJson(
            "/api/v1/merchant/stores/{$store->id}/orders/{$orderId}",
            ['status' => 'pending'],
            ['Authorization' => "Bearer {$token}"]
        )->assertStatus(200);

        Bus::assertNotDispatched(SendOrderStatusUpdatedJob::class);
    }

    public function test_merchant_can_create_manual_order(): void
    {
        ['token' => $token, 'store' => $store, 'product' => $product] = $this->seedMerchantStoreWithProduct();

        Auth::guard('sanctum')->forgetUser();

        $response = $this->postJson(
            "/api/v1/merchant/stores/{$store->id}/orders",
            [
                'notes' => 'Counter sale',
                'items' => [
                    ['product_id' => $product->id, 'quantity' => 2, 'unit_price' => 10],
                ],
            ],
            ['Authorization' => "Bearer {$token}"]
        );

        $response->assertStatus(201);
        $response->assertJsonPath('data.status', 'pending');
        $orderNumber = $response->json('data.order_number');
        $this->assertIsString($orderNumber);
        $this->assertStringStartsWith('ORD-', $orderNumber);

        $this->assertSame(1, Order::query()->where('store_id', $store->id)->count());
    }
}
