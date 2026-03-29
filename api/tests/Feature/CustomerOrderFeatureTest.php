<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\ShippingMethod;
use App\Models\Store;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Tests\TestCase;

class CustomerOrderFeatureTest extends TestCase
{
    use RefreshDatabase;

    private function registerAndGetToken(array $payload): string
    {
        $response = $this->postJson('/api/v1/auth/register', $payload);
        $response->assertStatus(201);

        return $response->json('token');
    }

    public function test_customer_can_list_orders_after_checkout_with_same_account(): void
    {
        $merchantToken = $this->registerAndGetToken([
            'name' => 'M',
            'email' => 'm@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'merchant',
        ]);

        $storeRes = $this->postJson('/api/v1/merchant/stores', [
            'name' => 'S',
            'slug' => 's-co',
            'theme' => 'fashion',
        ], ['Authorization' => "Bearer {$merchantToken}"]);
        $storeId = $storeRes->json('data.id');
        $store = Store::query()->findOrFail($storeId);

        $productRes = $this->postJson(
            "/api/v1/merchant/stores/{$storeId}/products",
            [
                'name' => 'P',
                'slug' => 'p',
                'price' => 5,
                'quantity' => 5,
                'is_active' => true,
            ],
            ['Authorization' => "Bearer {$merchantToken}"]
        );
        $product = Product::query()->findOrFail($productRes->json('data.id'));

        ShippingMethod::query()->create([
            'store_id' => $store->id,
            'name' => 'Free',
            'price' => 0,
            'is_active' => true,
        ]);

        Auth::guard('sanctum')->forgetUser();

        $customerToken = $this->registerAndGetToken([
            'name' => 'C',
            'email' => 'cust@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'customer',
        ]);

        $this->postJson("/api/v1/storefront/stores/{$store->id}/checkout/orders", [
            'items' => [['product_id' => $product->id, 'quantity' => 1]],
            'customer' => ['email' => 'cust@example.com'],
        ], [
            'Authorization' => "Bearer {$customerToken}",
        ])->assertStatus(201);

        Auth::guard('sanctum')->forgetUser();

        $list = $this->getJson('/api/v1/customer/orders', [
            'Authorization' => "Bearer {$customerToken}",
        ]);
        $list->assertStatus(200);
        $this->assertCount(1, $list->json('data'));
        $this->assertSame($store->id, $list->json('data.0.store.id'));
    }
}
