<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\Store;
use App\Models\User;
use App\Services\Stripe\StripePaymentIntentService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Mockery;
use Tests\TestCase;

class StripeCheckoutFeatureTest extends TestCase
{
    use RefreshDatabase;

    public function test_payment_intent_returns_client_secret_when_stripe_service_succeeds(): void
    {
        $user = User::factory()->create();
        $store = Store::query()->create([
            'owner_id' => $user->id,
            'name' => 'Pay Store',
            'slug' => 'pay-store',
            'is_active' => true,
        ]);

        $product = Product::query()->create([
            'store_id' => $store->id,
            'category_id' => null,
            'name' => 'Item',
            'slug' => 'item',
            'price' => 10.00,
            'quantity' => 10,
            'track_quantity' => false,
            'allow_backorder' => true,
            'is_active' => true,
        ]);

        $place = $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/orders", [
            'items' => [
                ['product_id' => $product->id, 'quantity' => 1],
            ],
            'customer' => [
                'email' => 'payer@example.com',
            ],
        ]);
        $place->assertStatus(201);
        $orderId = $place->json('data.id');

        $mock = Mockery::mock(StripePaymentIntentService::class);
        $mock->shouldReceive('createOrRetrieveForOrder')
            ->once()
            ->andReturn([
                'client_secret' => 'cs_test_123',
                'payment_intent_id' => 'pi_test_456',
            ]);
        $this->instance(StripePaymentIntentService::class, $mock);

        $response = $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/orders/{$orderId}/payment-intent", [
            'customer_email' => 'payer@example.com',
        ]);

        $response->assertStatus(200);
        $response->assertJsonPath('data.client_secret', 'cs_test_123');
        $response->assertJsonPath('data.payment_intent_id', 'pi_test_456');
    }

    public function test_payment_intent_rejects_wrong_customer_email(): void
    {
        $user = User::factory()->create();
        $store = Store::query()->create([
            'owner_id' => $user->id,
            'name' => 'Pay Store 2',
            'slug' => 'pay-store-2',
            'is_active' => true,
        ]);

        $product = Product::query()->create([
            'store_id' => $store->id,
            'category_id' => null,
            'name' => 'Item',
            'slug' => 'item-2',
            'price' => 10.00,
            'quantity' => 10,
            'track_quantity' => false,
            'allow_backorder' => true,
            'is_active' => true,
        ]);

        $place = $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/orders", [
            'items' => [
                ['product_id' => $product->id, 'quantity' => 1],
            ],
            'customer' => [
                'email' => 'real@example.com',
            ],
        ]);
        $place->assertStatus(201);
        $orderId = $place->json('data.id');

        $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/orders/{$orderId}/payment-intent", [
            'customer_email' => 'other@example.com',
        ])->assertStatus(403);
    }

    public function test_payment_intent_returns_404_when_order_not_in_store(): void
    {
        $user = User::factory()->create();
        $storeA = Store::query()->create([
            'owner_id' => $user->id,
            'name' => 'A',
            'slug' => 'store-a',
            'is_active' => true,
        ]);
        $storeB = Store::query()->create([
            'owner_id' => $user->id,
            'name' => 'B',
            'slug' => 'store-b',
            'is_active' => true,
        ]);

        $product = Product::query()->create([
            'store_id' => $storeA->id,
            'category_id' => null,
            'name' => 'Item',
            'slug' => 'item-3',
            'price' => 10.00,
            'quantity' => 10,
            'track_quantity' => false,
            'allow_backorder' => true,
            'is_active' => true,
        ]);

        $place = $this->postJson("/api/v1/storefront/stores/{$storeA->id}/checkout/orders", [
            'items' => [
                ['product_id' => $product->id, 'quantity' => 1],
            ],
            'customer' => [
                'email' => 'x@example.com',
            ],
        ]);
        $orderId = $place->json('data.id');

        $this->postJson("/api/v1/storefront/stores/{$storeB->id}/checkout/orders/{$orderId}/payment-intent", [
            'customer_email' => 'x@example.com',
        ])->assertStatus(404);
    }

    protected function tearDown(): void
    {
        Mockery::close();
        parent::tearDown();
    }
}
