<?php

namespace Tests\Feature;

use App\Models\Customer;
use App\Models\DiscountCode;
use App\Models\ShippingMethod;
use App\Models\Store;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Tests\TestCase;

class MerchantOperationsFeatureTest extends TestCase
{
    use RefreshDatabase;

    private function registerAndCreateStore(): array
    {
        $reg = $this->postJson('/api/v1/auth/register', [
            'name' => 'Op Merchant',
            'email' => 'op@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'merchant',
        ]);
        $reg->assertStatus(201);
        $token = $reg->json('token');

        $storeRes = $this->postJson('/api/v1/merchant/stores', [
            'name' => 'Op Shop',
            'slug' => 'op-shop',
            'theme' => 'fashion',
        ], ['Authorization' => "Bearer {$token}"]);
        $storeRes->assertStatus(201);
        $store = Store::query()->findOrFail($storeRes->json('data.id'));

        return compact('token', 'store');
    }

    public function test_merchant_can_list_customers_for_store(): void
    {
        ['token' => $token, 'store' => $store] = $this->registerAndCreateStore();

        Customer::query()->create([
            'store_id' => $store->id,
            'email' => 'c1@example.com',
            'first_name' => 'One',
            'total_orders' => 0,
            'total_spent' => 0,
            'accepts_marketing' => false,
        ]);

        Auth::guard('sanctum')->forgetUser();

        $res = $this->getJson("/api/v1/merchant/stores/{$store->id}/customers", [
            'Authorization' => "Bearer {$token}",
        ]);
        $res->assertStatus(200);
        $this->assertCount(1, $res->json('data'));
        $this->assertSame('c1@example.com', $res->json('data.0.email'));
    }

    public function test_merchant_can_crud_discount_codes(): void
    {
        ['token' => $token, 'store' => $store] = $this->registerAndCreateStore();

        Auth::guard('sanctum')->forgetUser();

        $create = $this->postJson(
            "/api/v1/merchant/stores/{$store->id}/discounts",
            [
                'code' => 'save10',
                'discount_type' => 'fixed',
                'discount_value' => 10,
                'is_active' => true,
            ],
            ['Authorization' => "Bearer {$token}"]
        );
        $create->assertStatus(201)->assertJsonPath('data.code', 'SAVE10');
        $id = $create->json('data.id');

        Auth::guard('sanctum')->forgetUser();

        $this->patchJson(
            "/api/v1/merchant/stores/{$store->id}/discounts/{$id}",
            ['description' => 'Ten off'],
            ['Authorization' => "Bearer {$token}"]
        )->assertStatus(200)->assertJsonPath('data.description', 'Ten off');

        Auth::guard('sanctum')->forgetUser();

        $this->deleteJson(
            "/api/v1/merchant/stores/{$store->id}/discounts/{$id}",
            [],
            ['Authorization' => "Bearer {$token}"]
        )->assertStatus(200);

        $this->assertSame(0, DiscountCode::query()->where('store_id', $store->id)->count());
    }

    public function test_merchant_can_crud_shipping_methods(): void
    {
        ['token' => $token, 'store' => $store] = $this->registerAndCreateStore();

        Auth::guard('sanctum')->forgetUser();

        $create = $this->postJson(
            "/api/v1/merchant/stores/{$store->id}/shipping-methods",
            [
                'name' => 'Standard',
                'price' => 5.5,
                'is_active' => true,
            ],
            ['Authorization' => "Bearer {$token}"]
        );
        $create->assertStatus(201);
        $id = $create->json('data.id');

        Auth::guard('sanctum')->forgetUser();

        $this->patchJson(
            "/api/v1/merchant/stores/{$store->id}/shipping-methods/{$id}",
            ['price' => 6],
            ['Authorization' => "Bearer {$token}"]
        )->assertStatus(200)->assertJsonPath('data.price', '6.00');

        Auth::guard('sanctum')->forgetUser();

        $this->deleteJson(
            "/api/v1/merchant/stores/{$store->id}/shipping-methods/{$id}",
            [],
            ['Authorization' => "Bearer {$token}"]
        )->assertStatus(200);

        $this->assertSame(0, ShippingMethod::query()->where('store_id', $store->id)->count());
    }
}
