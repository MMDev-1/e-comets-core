<?php

namespace Tests\Feature;

use App\Models\Store;
use App\Models\UserStoreAccess;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Laravel\Sanctum\PersonalAccessToken;
use Tests\TestCase;

class MerchantCatalogFeatureTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Sanctum's RequestGuard caches the resolved user; it is not cleared when the test
     * client issues a new HTTP request. Forget between Bearer-authenticated calls so
     * each request resolves the token from the Authorization header.
     */
    private function resetSanctumGuard(): void
    {
        Auth::guard('sanctum')->forgetUser();
    }

    private function registerAndGetToken(array $payload): string
    {
        $response = $this->postJson('/api/v1/auth/register', $payload);
        $response->assertStatus(201);

        $token = $response->json('token');
        $this->assertIsString($token);

        return $token;
    }

    public function test_merchant_can_crud_categories_products_and_variants(): void
    {
        $token = $this->registerAndGetToken([
            'name' => 'Merchant 1',
            'email' => 'm1@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'merchant',
        ]);

        $storeResponse = $this->postJson('/api/v1/merchant/stores', [
            'name' => 'Store A',
            'slug' => 'store-a',
            'theme' => 'fashion',
        ], [
            'Authorization' => "Bearer {$token}",
        ]);

        $storeResponse->assertStatus(201);
        $storeId = $storeResponse->json('data.id');

        $this->assertIsString($storeId);

        $categoryResponse = $this->postJson(
            "/api/v1/merchant/stores/{$storeId}/categories",
            [
                'name' => 'Category A',
                'slug' => 'category-a',
                'description' => 'desc',
            ],
            [
                'Authorization' => "Bearer {$token}",
            ]
        );
        $categoryResponse->assertStatus(201);
        $categoryId = $categoryResponse->json('data.id');
        $this->assertIsString($categoryId);

        $categoryPatch = $this->patchJson(
            "/api/v1/merchant/stores/{$storeId}/categories/{$categoryId}",
            [
                'name' => 'Category A Updated',
                'slug' => 'category-a-updated',
                'description' => 'desc2',
                'is_active' => false,
            ],
            [
                'Authorization' => "Bearer {$token}",
            ]
        );
        $categoryPatch->assertStatus(200);
        $this->assertSame('Category A Updated', $categoryPatch->json('data.name'));
        $this->assertFalse($categoryPatch->json('data.is_active'));

        $productResponse = $this->postJson(
            "/api/v1/merchant/stores/{$storeId}/products",
            [
                'name' => 'Product A',
                'slug' => 'product-a',
                'price' => 50,
                'category_id' => $categoryId,
                'short_description' => 'short',
                'description' => 'desc',
                'is_active' => true,
                'is_featured' => false,
            ],
            [
                'Authorization' => "Bearer {$token}",
            ]
        );
        $productResponse->assertStatus(201);
        $productId = $productResponse->json('data.id');
        $this->assertIsString($productId);

        $productPatch = $this->patchJson(
            "/api/v1/merchant/stores/{$storeId}/products/{$productId}",
            [
                'name' => 'Product A Updated',
                'slug' => 'product-a-updated',
                'price' => 60,
                'category_id' => $categoryId,
                'short_description' => 'short2',
                'description' => 'desc2',
                'is_active' => false,
            ],
            [
                'Authorization' => "Bearer {$token}",
            ]
        );
        $productPatch->assertStatus(200);
        $this->assertSame('Product A Updated', $productPatch->json('data.name'));
        $this->assertFalse($productPatch->json('data.is_active'));

        $variantResponse = $this->postJson(
            "/api/v1/merchant/stores/{$storeId}/products/{$productId}/variants",
            [
                'name' => 'Size 1',
                'sku' => 's1',
                'price' => 60,
                'compare_at_price' => 70,
                'quantity' => 5,
                'options' => ['size' => '1'],
                'is_active' => true,
            ],
            [
                'Authorization' => "Bearer {$token}",
            ]
        );
        $variantResponse->assertStatus(201);
        $variantId = $variantResponse->json('data.id');
        $this->assertIsString($variantId);

        $variantPatch = $this->patchJson(
            "/api/v1/merchant/stores/{$storeId}/products/{$productId}/variants/{$variantId}",
            [
                'name' => 'Size 1 Updated',
                'sku' => 's1u',
                'price' => 65,
                'quantity' => 7,
                'options' => ['size' => '1u'],
                'is_active' => false,
            ],
            [
                'Authorization' => "Bearer {$token}",
            ]
        );
        $variantPatch->assertStatus(200);
        $this->assertSame('Size 1 Updated', $variantPatch->json('data.name'));
        $this->assertFalse($variantPatch->json('data.is_active'));

        $variantDelete = $this->deleteJson(
            "/api/v1/merchant/stores/{$storeId}/products/{$productId}/variants/{$variantId}",
            [],
            [
                'Authorization' => "Bearer {$token}",
            ]
        );
        $variantDelete->assertStatus(200);
        $this->assertTrue($variantDelete->json('ok'));

        $productDelete = $this->deleteJson(
            "/api/v1/merchant/stores/{$storeId}/products/{$productId}",
            [],
            [
                'Authorization' => "Bearer {$token}",
            ]
        );
        $productDelete->assertStatus(200);
        $this->assertTrue($productDelete->json('ok'));

        $categoryDelete = $this->deleteJson(
            "/api/v1/merchant/stores/{$storeId}/categories/{$categoryId}",
            [],
            [
                'Authorization' => "Bearer {$token}",
            ]
        );
        $categoryDelete->assertStatus(200);
        $this->assertTrue($categoryDelete->json('ok'));
    }

    public function test_customer_cannot_create_store(): void
    {
        $token = $this->registerAndGetToken([
            'name' => 'Customer',
            'email' => 'c@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'customer',
        ]);

        $this->postJson(
            '/api/v1/merchant/stores',
            [
                'name' => 'Should Fail',
                'slug' => 'should-fail',
                'theme' => 'fashion',
            ],
            [
                'Authorization' => "Bearer {$token}",
            ]
        )->assertStatus(403);
    }

    public function test_merchant_cannot_manage_other_users_store(): void
    {
        $this->resetSanctumGuard();

        $tokenA = $this->registerAndGetToken([
            'name' => 'Merchant A',
            'email' => 'ma@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'merchant',
        ]);

        $this->resetSanctumGuard();

        $storeA = $this->postJson('/api/v1/merchant/stores', [
            'name' => 'Store A',
            'slug' => 'store-a-2',
            'theme' => 'fashion',
        ], [
            'Authorization' => "Bearer {$tokenA}",
        ]);
        $storeA->assertStatus(201);
        $storeId = $storeA->json('data.id');

        $tokenB = $this->registerAndGetToken([
            'name' => 'Merchant B',
            'email' => 'mb@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'merchant',
        ]);

        $this->assertNotSame($tokenA, $tokenB, 'Sanity: tokenA and tokenB should be different plaintext tokens');
        $tokenIdA = explode('|', $tokenA, 2)[0];
        $tokenIdB = explode('|', $tokenB, 2)[0];
        $this->assertNotSame($tokenIdA, $tokenIdB, 'Sanity: Sanctum token id prefix should differ');

        $this->resetSanctumGuard();

        $userAResponse = $this
            ->withHeader('Authorization', "Bearer {$tokenA}")
            ->getJson('/api/v1/auth/user');
        $userAResponse->assertStatus(200);
        $userAId = $userAResponse->json('data.id');
        $this->assertIsString($userAId);

        $this->resetSanctumGuard();

        $userBResponse = $this
            ->withHeader('Authorization', "Bearer {$tokenB}")
            ->getJson('/api/v1/auth/user');
        $userBResponse->assertStatus(200);
        $userBId = $userBResponse->json('data.id');
        $this->assertIsString($userBId);

        $tokenRecordA = PersonalAccessToken::query()->findOrFail($tokenIdA);
        $tokenRecordB = PersonalAccessToken::query()->findOrFail($tokenIdB);
        $this->assertSame($userAId, $tokenRecordA->tokenable_id);
        $this->assertSame($userBId, $tokenRecordB->tokenable_id);
        $this->assertNotSame($tokenRecordA->tokenable_id, $tokenRecordB->tokenable_id, 'Sanity: tokenA and tokenB should belong to different users');

        $store = Store::query()->findOrFail($storeId);
        $this->assertNotSame($store->owner_id, $userBId, 'Test assumption: merchant B should not own store A');

        $hasGrant = UserStoreAccess::query()
            ->where('store_id', $storeId)
            ->where('user_id', $userBId)
            ->exists();
        $this->assertFalse($hasGrant, 'Test assumption: merchant B should have no staff grants');

        $this->resetSanctumGuard();

        $this->postJson(
            "/api/v1/merchant/stores/{$storeId}/categories",
            [
                'name' => 'No Access',
                'slug' => 'no-access',
                'description' => 'x',
            ],
            [
                'Authorization' => "Bearer {$tokenB}",
            ]
        )->assertStatus(403);
    }
}
