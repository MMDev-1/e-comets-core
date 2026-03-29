<?php

namespace Tests\Feature;

use App\Models\AbandonedCart;
use App\Models\Store;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RecordAbandonedCartFeatureTest extends TestCase
{
    use RefreshDatabase;

    public function test_storefront_can_record_abandoned_cart(): void
    {
        $user = User::factory()->create();
        $store = Store::query()->create([
            'owner_id' => $user->id,
            'name' => 'Cart Store',
            'slug' => 'cart-store',
            'is_active' => true,
        ]);

        $this->postJson("/api/v1/storefront/stores/{$store->id}/abandoned-carts", [
            'customer_email' => 'Cart@Example.com',
            'cart_items' => [['name' => 'Item']],
            'cart_total' => 12.5,
        ])->assertStatus(200)->assertJson(['ok' => true]);

        $this->assertDatabaseHas('abandoned_carts', [
            'store_id' => $store->id,
            'customer_email' => 'cart@example.com',
        ]);

        $cart = AbandonedCart::query()->where('store_id', $store->id)->firstOrFail();
        $this->assertSame(0, (int) $cart->reminder_count);
    }
}
