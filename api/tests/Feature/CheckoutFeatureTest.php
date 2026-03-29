<?php

namespace Tests\Feature;

use App\Models\DiscountCode;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\ShippingMethod;
use App\Models\Store;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CheckoutFeatureTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @return array{store: Store, product: Product, variant: ProductVariant, shipping: ShippingMethod}
     */
    private function seedStoreWithCatalog(): array
    {
        $user = User::factory()->create();

        $store = Store::query()->create([
            'owner_id' => $user->id,
            'name' => 'Checkout Store',
            'slug' => 'checkout-store',
            'is_active' => true,
        ]);

        $product = Product::query()->create([
            'store_id' => $store->id,
            'category_id' => null,
            'name' => 'Base Product',
            'slug' => 'base-product',
            'price' => 40.00,
            'quantity' => 5,
            'track_quantity' => true,
            'allow_backorder' => false,
            'is_active' => true,
        ]);

        $variant = ProductVariant::query()->create([
            'product_id' => $product->id,
            'name' => 'Large',
            'sku' => 'L',
            'price' => 45.00,
            'quantity' => 3,
            'is_active' => true,
        ]);

        $shipping = ShippingMethod::query()->create([
            'store_id' => $store->id,
            'name' => 'Standard',
            'price' => 8.50,
            'is_active' => true,
        ]);

        return compact('store', 'product', 'variant', 'shipping');
    }

    public function test_checkout_calculate_totals_line_items_and_subtotal(): void
    {
        ['store' => $store, 'product' => $product] = $this->seedStoreWithCatalog();

        $response = $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/calculate", [
            'items' => [
                ['product_id' => $product->id, 'quantity' => 2],
            ],
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('valid', true)
            ->assertJsonPath('errors', [])
            ->assertJsonPath('calculation.currency', 'USD');

        $this->assertEqualsWithDelta(80.0, (float) $response->json('calculation.subtotal'), 0.001);
        $this->assertEqualsWithDelta(80.0, (float) $response->json('calculation.total'), 0.001);

        $lines = $response->json('calculation.line_items');
        $this->assertCount(1, $lines);
        $this->assertSame($product->id, $lines[0]['product_id']);
        $this->assertSame(2, $lines[0]['quantity']);
        $this->assertEqualsWithDelta(40.0, (float) $lines[0]['unit_price'], 0.001);
        $this->assertEqualsWithDelta(80.0, (float) $lines[0]['total'], 0.001);
    }

    public function test_checkout_calculate_uses_variant_price_and_stock(): void
    {
        ['store' => $store, 'product' => $product, 'variant' => $variant] = $this->seedStoreWithCatalog();

        $response = $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/calculate", [
            'items' => [
                [
                    'product_id' => $product->id,
                    'variant_id' => $variant->id,
                    'quantity' => 1,
                ],
            ],
        ]);

        $response->assertStatus(200)->assertJsonPath('valid', true);
        $lines = $response->json('calculation.line_items');
        $this->assertSame('Base Product - Large', $lines[0]['name']);
        $this->assertEqualsWithDelta(45.0, (float) $lines[0]['unit_price'], 0.001);
    }

    public function test_checkout_calculate_rejects_oversell_when_tracking_inventory(): void
    {
        ['store' => $store, 'product' => $product, 'variant' => $variant] = $this->seedStoreWithCatalog();

        $response = $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/calculate", [
            'items' => [
                [
                    'product_id' => $product->id,
                    'variant_id' => $variant->id,
                    'quantity' => 10,
                ],
            ],
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('valid', false);

        $this->assertNotEmpty($response->json('errors'));
        $this->assertSame([], $response->json('calculation.line_items'));
    }

    public function test_checkout_calculate_inactive_product_fails(): void
    {
        ['store' => $store, 'product' => $product] = $this->seedStoreWithCatalog();
        $product->update(['is_active' => false]);

        $response = $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/calculate", [
            'items' => [
                ['product_id' => $product->id, 'quantity' => 1],
            ],
        ]);

        $response->assertStatus(200)->assertJsonPath('valid', false);
        $this->assertStringContainsString('not available', implode(' ', $response->json('errors')));
    }

    public function test_checkout_calculate_applies_shipping_and_discount(): void
    {
        ['store' => $store, 'product' => $product, 'shipping' => $shipping] = $this->seedStoreWithCatalog();

        DiscountCode::query()->create([
            'store_id' => $store->id,
            'code' => 'HALF',
            'discount_type' => 'percent',
            'discount_value' => 50,
            'is_active' => true,
        ]);

        $response = $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/calculate", [
            'items' => [
                ['product_id' => $product->id, 'quantity' => 1],
            ],
            'shipping_method_id' => $shipping->id,
            'discount_code' => 'half',
        ]);

        $response->assertStatus(200)->assertJsonPath('valid', true);
        $this->assertEqualsWithDelta(8.5, (float) $response->json('calculation.shipping_amount'), 0.001);
        $this->assertEqualsWithDelta(20.0, (float) $response->json('calculation.discount_amount'), 0.001);
        // 40 + 8.5 - 20 = 28.5
        $this->assertEqualsWithDelta(28.5, (float) $response->json('calculation.total'), 0.001);
        $this->assertSame($shipping->id, $response->json('calculation.shipping_method.id'));
    }

    public function test_checkout_calculate_enforces_discount_minimum_order(): void
    {
        ['store' => $store, 'product' => $product] = $this->seedStoreWithCatalog();

        DiscountCode::query()->create([
            'store_id' => $store->id,
            'code' => 'BIG',
            'discount_type' => 'fixed',
            'discount_value' => 5,
            'minimum_order' => 1000,
            'is_active' => true,
        ]);

        $response = $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/calculate", [
            'items' => [
                ['product_id' => $product->id, 'quantity' => 1],
            ],
            'discount_code' => 'big',
        ]);

        $response->assertStatus(200)->assertJsonPath('valid', false);
        $this->assertStringContainsString('Minimum order', implode(' ', $response->json('errors')));
    }

    public function test_checkout_calculate_inactive_store_returns_404(): void
    {
        ['store' => $store, 'product' => $product] = $this->seedStoreWithCatalog();
        $store->update(['is_active' => false]);

        $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/calculate", [
            'items' => [
                ['product_id' => $product->id, 'quantity' => 1],
            ],
        ])->assertStatus(404);
    }

    public function test_checkout_calculate_requires_items(): void
    {
        ['store' => $store] = $this->seedStoreWithCatalog();

        $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/calculate", [
            'items' => [],
        ])->assertStatus(422);
    }
}
