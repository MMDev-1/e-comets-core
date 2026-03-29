<?php

namespace Tests\Feature;

use App\Models\Store;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MerchantStoreThemeFeatureTest extends TestCase
{
    use RefreshDatabase;

    private function registerAndGetToken(): string
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Theme Merchant',
            'email' => 'theme-merchant@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'merchant',
        ]);
        $response->assertStatus(201);

        $token = $response->json('token');
        $this->assertIsString($token);

        return $token;
    }

    public function test_patch_rejects_invalid_theme(): void
    {
        $token = $this->registerAndGetToken();

        $storeRes = $this->postJson('/api/v1/merchant/stores', [
            'name' => 'Themed',
            'slug' => 'themed-store',
            'theme' => 'fashion',
        ], [
            'Authorization' => 'Bearer '.$token,
        ]);
        $storeRes->assertStatus(201);
        $storeId = $storeRes->json('data.id');

        $patch = $this->patchJson("/api/v1/merchant/stores/{$storeId}", [
            'theme' => 'not-a-real-theme',
        ], [
            'Authorization' => 'Bearer '.$token,
        ]);
        $patch->assertStatus(422);
    }

    public function test_patch_accepts_valid_theme_and_branding_fields(): void
    {
        $token = $this->registerAndGetToken();

        $storeRes = $this->postJson('/api/v1/merchant/stores', [
            'name' => 'Branded',
            'slug' => 'branded-store',
        ], [
            'Authorization' => 'Bearer '.$token,
        ]);
        $storeRes->assertStatus(201);
        $storeId = $storeRes->json('data.id');

        $patch = $this->patchJson("/api/v1/merchant/stores/{$storeId}", [
            'theme' => 'electronics',
            'primary_color' => '#336699',
            'logo_url' => 'https://cdn.example.com/logo.png',
            'banner_url' => 'https://cdn.example.com/banner.jpg',
        ], [
            'Authorization' => 'Bearer '.$token,
        ]);
        $patch->assertStatus(200)
            ->assertJsonPath('data.theme', 'electronics')
            ->assertJsonPath('data.primary_color', '#336699')
            ->assertJsonPath('data.logo_url', 'https://cdn.example.com/logo.png')
            ->assertJsonPath('data.banner_url', 'https://cdn.example.com/banner.jpg');

        $this->assertSame(
            'electronics',
            Store::query()->find($storeId)?->theme?->value,
        );
    }

    public function test_create_rejects_invalid_theme(): void
    {
        $token = $this->registerAndGetToken();

        $storeRes = $this->postJson('/api/v1/merchant/stores', [
            'name' => 'Bad theme',
            'slug' => 'bad-theme-store',
            'theme' => 'space',
        ], [
            'Authorization' => 'Bearer '.$token,
        ]);
        $storeRes->assertStatus(422);
    }
}
