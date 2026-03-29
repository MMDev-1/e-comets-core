<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\Store;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class MerchantShopifyFeatureTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @return array{token: string, store: Store}
     */
    private function registerMerchantWithStore(): array
    {
        $reg = $this->postJson('/api/v1/auth/register', [
            'name' => 'Shopify Merchant',
            'email' => 'shopify@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'merchant',
        ]);
        $reg->assertStatus(201);
        $token = $reg->json('token');

        $storeRes = $this->postJson('/api/v1/merchant/stores', [
            'name' => 'Shopify Shop',
            'slug' => 'shopify-shop',
            'theme' => 'fashion',
        ], ['Authorization' => "Bearer {$token}"]);
        $storeRes->assertStatus(201);
        $store = Store::query()->findOrFail($storeRes->json('data.id'));

        return ['token' => $token, 'store' => $store];
    }

    private function fakeShopifyHappyPath(): void
    {
        Http::fake(function (Request $request) {
            $url = $request->url();
            if (str_contains($url, 'shop.json')) {
                return Http::response([
                    'shop' => [
                        'name' => 'Test Shop',
                        'email' => 'owner@test.com',
                        'domain' => 'test.com',
                        'myshopify_domain' => 'test-shop.myshopify.com',
                        'currency' => 'USD',
                        'product_count' => 1,
                    ],
                ], 200);
            }
            if (str_contains($url, 'products.json')) {
                return Http::response([
                    'products' => [[
                        'id' => 90001,
                        'title' => 'Imported Mug',
                        'body_html' => '<p>Nice mug</p>',
                        'handle' => 'imported-mug',
                        'status' => 'active',
                        'product_type' => 'Drinkware',
                        'tags' => 'mug, sale',
                        'variants' => [[
                            'id' => 111,
                            'title' => 'Default Title',
                            'price' => '12.50',
                            'compare_at_price' => null,
                            'sku' => 'MUG-1',
                            'inventory_quantity' => 5,
                            'weight' => 0.5,
                            'option1' => 'Default Title',
                            'option2' => null,
                            'option3' => null,
                            'image_id' => null,
                        ]],
                        'images' => [],
                        'options' => [],
                    ]],
                ], 200);
            }

            return Http::response(['error' => 'unexpected url: '.$url], 500);
        });
    }

    public function test_verify_returns_401_when_shopify_rejects(): void
    {
        ['token' => $token, 'store' => $store] = $this->registerMerchantWithStore();
        Auth::guard('sanctum')->forgetUser();

        Http::fake([
            '*' => Http::response(['errors' => 'nope'], 401),
        ]);

        $res = $this->postJson(
            "/api/v1/merchant/stores/{$store->id}/shopify/verify",
            [
                'shop_domain' => 'test-shop.myshopify.com',
                'access_token' => 'bad-token',
            ],
            ['Authorization' => "Bearer {$token}"]
        );

        $res->assertStatus(401);
    }

    public function test_save_integration_and_sync_imports_product(): void
    {
        ['token' => $token, 'store' => $store] = $this->registerMerchantWithStore();
        Auth::guard('sanctum')->forgetUser();

        $this->fakeShopifyHappyPath();

        $put = $this->putJson(
            "/api/v1/merchant/stores/{$store->id}/shopify/integration",
            [
                'shop_domain' => 'test-shop',
                'access_token' => 'shpat_test_123',
            ],
            ['Authorization' => "Bearer {$token}"]
        );
        $put->assertStatus(200)->assertJsonPath('data.shopify_connected', true);

        $show = $this->getJson("/api/v1/merchant/stores/{$store->id}/shopify/integration", [
            'Authorization' => "Bearer {$token}",
        ]);
        $show->assertStatus(200)->assertJsonPath('data.shopify_shop_domain', 'test-shop.myshopify.com');

        $sync = $this->postJson(
            "/api/v1/merchant/stores/{$store->id}/shopify/sync",
            ['upload_images' => false],
            ['Authorization' => "Bearer {$token}"]
        );
        $sync->assertStatus(202)->assertJsonPath('data.status', 'completed');

        $product = Product::query()
            ->where('store_id', $store->id)
            ->where('shopify_product_id', 90001)
            ->first();
        $this->assertNotNull($product);
        $this->assertSame('Imported Mug', $product->name);
        $this->assertSame(5, $product->quantity);

        $list = $this->getJson("/api/v1/merchant/stores/{$store->id}/shopify/imports", [
            'Authorization' => "Bearer {$token}",
        ]);
        $list->assertStatus(200);
        $this->assertGreaterThanOrEqual(1, count($list->json('data')));
    }

    public function test_second_sync_updates_same_product(): void
    {
        ['token' => $token, 'store' => $store] = $this->registerMerchantWithStore();
        Auth::guard('sanctum')->forgetUser();

        $productsCall = 0;
        Http::fake(function (Request $request) use (&$productsCall) {
            $url = $request->url();
            if (str_contains($url, 'shop.json')) {
                return Http::response([
                    'shop' => [
                        'name' => 'Test Shop',
                        'email' => 'owner@test.com',
                        'domain' => 'test.com',
                        'myshopify_domain' => 'test-shop.myshopify.com',
                        'currency' => 'USD',
                        'product_count' => 1,
                    ],
                ], 200);
            }
            if (str_contains($url, 'products.json')) {
                $productsCall++;
                $title = $productsCall >= 2 ? 'Renamed Mug' : 'Imported Mug';
                $qty = $productsCall >= 2 ? 2 : 5;
                $price = $productsCall >= 2 ? '15.00' : '12.50';
                $html = $productsCall >= 2 ? '<p>Updated</p>' : '<p>Nice mug</p>';

                return Http::response([
                    'products' => [[
                        'id' => 90001,
                        'title' => $title,
                        'body_html' => $html,
                        'handle' => 'imported-mug',
                        'status' => 'active',
                        'product_type' => 'Drinkware',
                        'tags' => 'mug',
                        'variants' => [[
                            'id' => 111,
                            'title' => 'Default Title',
                            'price' => $price,
                            'compare_at_price' => null,
                            'sku' => 'MUG-1',
                            'inventory_quantity' => $qty,
                            'weight' => 0.5,
                            'option1' => 'Default Title',
                            'option2' => null,
                            'option3' => null,
                            'image_id' => null,
                        ]],
                        'images' => [],
                        'options' => [],
                    ]],
                ], 200);
            }

            return Http::response(['error' => 'unexpected '.$url], 500);
        });

        $this->putJson(
            "/api/v1/merchant/stores/{$store->id}/shopify/integration",
            [
                'shop_domain' => 'test-shop',
                'access_token' => 'shpat_test_123',
            ],
            ['Authorization' => "Bearer {$token}"]
        )->assertStatus(200);

        $this->postJson(
            "/api/v1/merchant/stores/{$store->id}/shopify/sync",
            [],
            ['Authorization' => "Bearer {$token}"]
        )->assertStatus(202);

        $this->postJson(
            "/api/v1/merchant/stores/{$store->id}/shopify/sync",
            [],
            ['Authorization' => "Bearer {$token}"]
        )->assertStatus(202);

        $this->assertSame(2, $productsCall);

        $product = Product::query()
            ->where('store_id', $store->id)
            ->where('shopify_product_id', 90001)
            ->first();
        $this->assertSame('Renamed Mug', $product->name);
        $this->assertSame(2, $product->quantity);
    }

    public function test_sync_without_integration_returns_422(): void
    {
        ['token' => $token, 'store' => $store] = $this->registerMerchantWithStore();
        Auth::guard('sanctum')->forgetUser();

        $res = $this->postJson(
            "/api/v1/merchant/stores/{$store->id}/shopify/sync",
            [],
            ['Authorization' => "Bearer {$token}"]
        );

        $res->assertStatus(422);
    }
}
