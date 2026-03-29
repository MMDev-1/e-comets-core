<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Product;
use App\Models\Store;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Config;
use Tests\TestCase;

class StripeWebhookFeatureTest extends TestCase
{
    use RefreshDatabase;

    public function test_payment_intent_succeeded_marks_order_paid(): void
    {
        Config::set('services.stripe.webhook_secret', 'whsec_test_secret');

        $user = User::factory()->create();
        $store = Store::query()->create([
            'owner_id' => $user->id,
            'name' => 'WH Store',
            'slug' => 'wh-store',
            'is_active' => true,
        ]);

        $product = Product::query()->create([
            'store_id' => $store->id,
            'category_id' => null,
            'name' => 'Item',
            'slug' => 'wh-item',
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
                'email' => 'buyer@example.com',
            ],
        ]);
        $place->assertStatus(201);
        $order = Order::query()->findOrFail($place->json('data.id'));
        $order->update([
            'stripe_payment_intent_id' => 'pi_wh_test_1',
        ]);

        $payload = json_encode([
            'id' => 'evt_test_wh_1',
            'object' => 'event',
            'type' => 'payment_intent.succeeded',
            'data' => [
                'object' => [
                    'id' => 'pi_wh_test_1',
                    'object' => 'payment_intent',
                    'metadata' => [
                        'order_id' => (string) $order->id,
                    ],
                ],
            ],
        ], JSON_THROW_ON_ERROR);

        $timestamp = time();
        $signedPayload = $timestamp.'.'.$payload;
        $signature = hash_hmac('sha256', $signedPayload, 'whsec_test_secret');
        $header = "t={$timestamp},v1={$signature}";

        $this->call('POST', '/api/v1/webhooks/stripe', [], [], [], [
            'HTTP_Stripe-Signature' => $header,
            'CONTENT_TYPE' => 'application/json',
        ], $payload)->assertOk();

        $order->refresh();
        $this->assertNotNull($order->paid_at);
        $this->assertSame('stripe', $order->payment_method);
    }

    public function test_webhook_returns_503_when_secret_missing(): void
    {
        Config::set('services.stripe.webhook_secret', '');

        $this->postJson('/api/v1/webhooks/stripe', [])->assertStatus(503);
    }
}
