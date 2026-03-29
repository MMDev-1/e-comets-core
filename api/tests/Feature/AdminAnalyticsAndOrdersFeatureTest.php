<?php

namespace Tests\Feature;

use App\Enums\AppRole;
use App\Jobs\SendOrderStatusUpdatedJob;
use App\Models\Order;
use App\Models\Product;
use App\Models\ShippingMethod;
use App\Models\Store;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Bus;
use Tests\TestCase;

class AdminAnalyticsAndOrdersFeatureTest extends TestCase
{
    use RefreshDatabase;

    private function adminToken(): string
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Admin',
            'email' => 'admin-analytics@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => AppRole::Admin->value,
        ]);
        $response->assertStatus(201);

        return $response->json('token');
    }

    public function test_admin_analytics_summary_includes_order_counts_and_revenue(): void
    {
        $token = $this->adminToken();

        $owner = User::factory()->create();
        $store = Store::query()->create([
            'owner_id' => $owner->id,
            'name' => 'Analytics Store',
            'slug' => 'analytics-store',
            'is_active' => true,
        ]);

        $product = Product::query()->create([
            'store_id' => $store->id,
            'category_id' => null,
            'name' => 'P',
            'slug' => 'p',
            'price' => 10.00,
            'quantity' => 5,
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

        $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/orders", [
            'items' => [['product_id' => $product->id, 'quantity' => 1]],
            'customer' => ['email' => 'buyer@example.com'],
        ])->assertStatus(201);

        $res = $this->getJson('/api/v1/admin/analytics/summary', [
            'Authorization' => "Bearer {$token}",
        ]);
        $res->assertStatus(200);
        $res->assertJsonPath('data.orders_count_total', 1);
        $res->assertJsonPath('data.orders_count_last_7_days', 1);
        $res->assertJsonPath('data.orders_count_last_30_days', 1);
        $res->assertJsonPath('data.stores_count', 1);
        $this->assertGreaterThanOrEqual(2, $res->json('data.users_count'));

        $rev = collect($res->json('data.revenue_by_currency_last_30_days'));
        $usd = $rev->firstWhere('currency', 'USD');
        $this->assertNotNull($usd);
        $this->assertSame(1, $usd['order_count']);
    }

    public function test_admin_analytics_orders_timeseries_buckets_by_day(): void
    {
        $token = $this->adminToken();

        $owner = User::factory()->create();
        $store = Store::query()->create([
            'owner_id' => $owner->id,
            'name' => 'Ts Store',
            'slug' => 'ts-store',
            'is_active' => true,
        ]);

        $product = Product::query()->create([
            'store_id' => $store->id,
            'category_id' => null,
            'name' => 'P',
            'slug' => 'p-ts',
            'price' => 10.00,
            'quantity' => 5,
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

        $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/orders", [
            'items' => [['product_id' => $product->id, 'quantity' => 1]],
            'customer' => ['email' => 'ts1@example.com'],
        ])->assertStatus(201);

        $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/orders", [
            'items' => [['product_id' => $product->id, 'quantity' => 1]],
            'customer' => ['email' => 'ts2@example.com'],
        ])->assertStatus(201);

        $orders = Order::query()->where('store_id', $store->id)->orderBy('created_at')->get();
        $this->assertCount(2, $orders);
        $orders[1]->forceFill(['created_at' => now()->subDays(3)])->save();

        $res = $this->getJson('/api/v1/admin/analytics/orders-timeseries?days=7', [
            'Authorization' => "Bearer {$token}",
        ]);
        $res->assertStatus(200);
        $res->assertJsonPath('data.days', 7);
        $series = collect($res->json('data.series'));
        $today = now(config('app.timezone'))->toDateString();
        $threeAgo = now(config('app.timezone'))->subDays(3)->toDateString();
        $this->assertSame(1, (int) $series->firstWhere('date', $today)['orders_count']);
        $this->assertSame(1, (int) $series->firstWhere('date', $threeAgo)['orders_count']);
    }

    public function test_admin_can_list_and_show_platform_orders(): void
    {
        $token = $this->adminToken();

        $owner = User::factory()->create();
        $store = Store::query()->create([
            'owner_id' => $owner->id,
            'name' => 'Order List Store',
            'slug' => 'order-list-store',
            'is_active' => true,
        ]);

        $product = Product::query()->create([
            'store_id' => $store->id,
            'category_id' => null,
            'name' => 'P2',
            'slug' => 'p2',
            'price' => 15.00,
            'quantity' => 5,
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

        $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/orders", [
            'items' => [['product_id' => $product->id, 'quantity' => 1]],
            'customer' => ['email' => 'list@example.com'],
        ])->assertStatus(201);

        $order = Order::query()->where('store_id', $store->id)->firstOrFail();

        $list = $this->getJson('/api/v1/admin/orders', [
            'Authorization' => "Bearer {$token}",
        ]);
        $list->assertStatus(200);
        $list->assertJsonPath('data.0.order_number', $order->order_number);
        $list->assertJsonPath('data.0.store.slug', 'order-list-store');

        $show = $this->getJson("/api/v1/admin/orders/{$order->id}", [
            'Authorization' => "Bearer {$token}",
        ]);
        $show->assertStatus(200);
        $show->assertJsonPath('data.order_number', $order->order_number);
        $show->assertJsonPath('data.store.slug', 'order-list-store');
    }

    public function test_admin_can_patch_platform_order_status_and_audits(): void
    {
        Bus::fake();

        $token = $this->adminToken();

        $owner = User::factory()->create();
        $store = Store::query()->create([
            'owner_id' => $owner->id,
            'name' => 'Admin Patch Store',
            'slug' => 'admin-patch-store',
            'is_active' => true,
        ]);

        $product = Product::query()->create([
            'store_id' => $store->id,
            'category_id' => null,
            'name' => 'P3',
            'slug' => 'p3',
            'price' => 12.00,
            'quantity' => 5,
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

        $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/orders", [
            'items' => [['product_id' => $product->id, 'quantity' => 1]],
            'customer' => ['email' => 'admin-patch-buyer@example.com'],
        ])->assertStatus(201);

        $order = Order::query()->where('store_id', $store->id)->firstOrFail();

        $patch = $this->patchJson(
            "/api/v1/admin/orders/{$order->id}",
            ['status' => 'processing', 'status_note' => 'Ops verified'],
            ['Authorization' => "Bearer {$token}"],
        );
        $patch->assertStatus(200)->assertJsonPath('data.status', 'processing');
        $patch->assertJsonPath('data.status_history.0.status', 'processing');

        Bus::assertDispatched(SendOrderStatusUpdatedJob::class, function (SendOrderStatusUpdatedJob $job) use ($order): bool {
            return $job->orderId === $order->id && $job->previousStatus === 'pending' && $job->statusNote === 'Ops verified';
        });

        $this->assertDatabaseHas('platform_audit_events', [
            'action' => 'admin.order.updated',
            'subject_id' => $order->id,
        ]);
    }

    public function test_merchant_cannot_access_admin_analytics_or_orders(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Merchant',
            'email' => 'merchant-analytics@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => AppRole::Merchant->value,
        ]);
        $response->assertStatus(201);
        $token = $response->json('token');

        $this->getJson('/api/v1/admin/analytics/summary', [
            'Authorization' => "Bearer {$token}",
        ])->assertStatus(403);

        $this->getJson('/api/v1/admin/analytics/orders-timeseries', [
            'Authorization' => "Bearer {$token}",
        ])->assertStatus(403);

        $this->getJson('/api/v1/admin/orders', [
            'Authorization' => "Bearer {$token}",
        ])->assertStatus(403);

        $patch = $this->patchJson('/api/v1/admin/orders/f47ac10b-58cc-4372-a567-0e02b2c3d479', [
            'status' => 'processing',
        ], [
            'Authorization' => "Bearer {$token}",
        ]);
        $this->assertContains($patch->getStatusCode(), [403, 404], 'non-admin must not update via admin orders');
    }
}
