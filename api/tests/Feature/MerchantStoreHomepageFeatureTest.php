<?php

namespace Tests\Feature;

use App\Models\Store;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MerchantStoreHomepageFeatureTest extends TestCase
{
    use RefreshDatabase;

    private function merchantToken(): string
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'PB Merchant',
            'email' => 'pb-merchant@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'merchant',
        ]);
        $response->assertStatus(201);

        $token = $response->json('token');
        $this->assertIsString($token);

        return $token;
    }

    public function test_homepage_get_returns_empty_before_save(): void
    {
        $token = $this->merchantToken();
        $storeRes = $this->postJson('/api/v1/merchant/stores', [
            'name' => 'PB Store',
            'slug' => 'pb-store',
        ], ['Authorization' => 'Bearer '.$token]);
        $storeRes->assertStatus(201);
        $storeId = $storeRes->json('data.id');

        $get = $this->getJson("/api/v1/merchant/stores/{$storeId}/homepage", [
            'Authorization' => 'Bearer '.$token,
        ]);
        $get->assertStatus(200)
            ->assertJsonPath('data.sections', []);
    }

    public function test_homepage_put_validates_section_type(): void
    {
        $token = $this->merchantToken();
        $storeRes = $this->postJson('/api/v1/merchant/stores', [
            'name' => 'PB Store 2',
            'slug' => 'pb-store-2',
        ], ['Authorization' => 'Bearer '.$token]);
        $storeId = $storeRes->json('data.id');

        $put = $this->putJson("/api/v1/merchant/stores/{$storeId}/homepage", [
            'sections' => [
                [
                    'id' => 'x',
                    'type' => 'not-a-section',
                    'title' => 'Bad',
                    'enabled' => true,
                    'settings' => [],
                ],
            ],
        ], ['Authorization' => 'Bearer '.$token]);
        $put->assertStatus(422);
    }

    public function test_homepage_put_persists_and_respects_plan_section_cap(): void
    {
        $token = $this->merchantToken();
        $storeRes = $this->postJson('/api/v1/merchant/stores', [
            'name' => 'PB Store 3',
            'slug' => 'pb-store-3',
        ], ['Authorization' => 'Bearer '.$token]);
        $storeId = $storeRes->json('data.id');

        $tooMany = [];
        for ($i = 0; $i < 11; $i++) {
            $tooMany[] = [
                'id' => 'h-'.$i,
                'type' => 'hero',
                'title' => 'Hero '.$i,
                'enabled' => true,
                'settings' => [],
            ];
        }

        $fail = $this->putJson("/api/v1/merchant/stores/{$storeId}/homepage", [
            'sections' => $tooMany,
        ], ['Authorization' => 'Bearer '.$token]);
        $fail->assertStatus(422);

        $ok = array_slice($tooMany, 0, 10);
        $put = $this->putJson("/api/v1/merchant/stores/{$storeId}/homepage", [
            'sections' => $ok,
        ], ['Authorization' => 'Bearer '.$token]);
        $put->assertStatus(200)
            ->assertJsonCount(10, 'data.sections');

        $this->assertCount(10, Store::query()->find($storeId)?->settings['homepage_sections'] ?? []);
    }

    public function test_storefront_includes_resolved_homepage_sections(): void
    {
        $token = $this->merchantToken();
        $storeRes = $this->postJson('/api/v1/merchant/stores', [
            'name' => 'PB Store 4',
            'slug' => 'pb-store-4',
            'theme' => 'fashion',
        ], ['Authorization' => 'Bearer '.$token]);
        $storeRes->assertStatus(201);

        $sf = $this->getJson('/api/v1/storefront/stores/pb-store-4');
        $sf->assertStatus(200);
        $sections = $sf->json('data.homepage_sections');
        $this->assertIsArray($sections);
        $this->assertNotEmpty($sections);
        $types = array_column($sections, 'type');
        $this->assertContains('hero', $types);
        $this->assertContains('product-grid', $types);
    }
}
