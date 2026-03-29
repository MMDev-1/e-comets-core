<?php

namespace Tests\Feature;

use App\Jobs\FanOutOrderCreatedWebhooksJob;
use App\Models\Product;
use App\Models\ShippingMethod;
use App\Models\Store;
use App\Models\StoreWebhook;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class StoreWebhookOrderCreatedFeatureTest extends TestCase
{
    use RefreshDatabase;

    public function test_place_order_after_commit_dispatches_fan_out_job(): void
    {
        Bus::fake([FanOutOrderCreatedWebhooksJob::class]);

        $user = User::factory()->create();
        $store = Store::query()->create([
            'owner_id' => $user->id,
            'name' => 'Hook Store',
            'slug' => 'hook-store',
            'is_active' => true,
        ]);

        StoreWebhook::query()->create([
            'store_id' => $store->id,
            'url' => 'https://hooks.example.test/receive',
            'events' => ['order.created'],
            'signing_secret' => 'test-secret',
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

        Bus::assertDispatched(FanOutOrderCreatedWebhooksJob::class);
    }

    public function test_fan_out_posts_signed_payload_to_configured_url(): void
    {
        Http::fake([
            'https://hooks.example.test/receive' => Http::response('ok', 200),
        ]);

        $user = User::factory()->create();
        $store = Store::query()->create([
            'owner_id' => $user->id,
            'name' => 'Hook Store 2',
            'slug' => 'hook-store-2',
            'is_active' => true,
        ]);

        StoreWebhook::query()->create([
            'store_id' => $store->id,
            'url' => 'https://hooks.example.test/receive',
            'events' => ['order.created'],
            'signing_secret' => 'test-secret',
            'is_active' => true,
        ]);

        $product = Product::query()->create([
            'store_id' => $store->id,
            'category_id' => null,
            'name' => 'P',
            'slug' => 'p2',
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

        $response = $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/orders", [
            'items' => [['product_id' => $product->id, 'quantity' => 1]],
            'customer' => ['email' => 'buyer@example.com'],
        ]);
        $response->assertStatus(201);
        $orderId = $response->json('data.id');
        $this->assertIsString($orderId);

        (new FanOutOrderCreatedWebhooksJob($orderId))->handle();

        Http::assertSent(function ($request) {
            if ($request->url() !== 'https://hooks.example.test/receive') {
                return false;
            }
            $sigHeader = $request->header('X-Ecomets-Signature');
            $sig = is_array($sigHeader) ? ($sigHeader[0] ?? null) : $sigHeader;
            $body = $request->body();
            $expected = hash_hmac('sha256', $body, 'test-secret');

            return $sig === $expected
                && str_contains($body, 'order.created')
                && str_contains($body, 'buyer@example.com');
        });
    }
}
