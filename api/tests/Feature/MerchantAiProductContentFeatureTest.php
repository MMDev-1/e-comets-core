<?php

namespace Tests\Feature;

use App\Enums\SubscriptionPlan;
use App\Models\AiUsage;
use App\Models\Category;
use App\Models\Product;
use App\Models\Store;
use App\Models\SubscriptionSetting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class MerchantAiProductContentFeatureTest extends TestCase
{
    use RefreshDatabase;

    private function enablePlatformAi(): void
    {
        SubscriptionSetting::query()->updateOrCreate(
            ['setting_key' => 'platform.ai_enabled'],
            ['setting_value' => '1', 'description' => 'test']
        );
        SubscriptionSetting::query()->updateOrCreate(
            ['setting_key' => 'platform.ai_monthly_token_cap'],
            ['setting_value' => '1000000', 'description' => 'test']
        );
    }

    /**
     * @return array{token: string, store: Store}
     */
    private function registerMerchantWithStore(?SubscriptionPlan $plan = null): array
    {
        $reg = $this->postJson('/api/v1/auth/register', [
            'name' => 'AI Merchant',
            'email' => 'ai@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'merchant',
        ]);
        $reg->assertStatus(201);
        $token = $reg->json('token');

        $storeRes = $this->postJson('/api/v1/merchant/stores', [
            'name' => 'AI Shop',
            'slug' => 'ai-shop',
            'theme' => 'fashion',
        ], ['Authorization' => "Bearer {$token}"]);
        $storeRes->assertStatus(201);
        $store = Store::query()->findOrFail($storeRes->json('data.id'));
        if ($plan !== null) {
            $store->forceFill(['subscription_plan' => $plan])->save();
        }

        return ['token' => $token, 'store' => $store];
    }

    public function test_starter_plan_gets_403(): void
    {
        $this->enablePlatformAi();
        ['token' => $token, 'store' => $store] = $this->registerMerchantWithStore(SubscriptionPlan::Starter);
        Auth::guard('sanctum')->forgetUser();

        $res = $this->postJson(
            "/api/v1/merchant/stores/{$store->id}/ai/product-content",
            ['type' => 'all', 'product_name' => 'Mug'],
            ['Authorization' => "Bearer {$token}"]
        );

        $res->assertStatus(403);
    }

    public function test_platform_disabled_gets_403(): void
    {
        ['token' => $token, 'store' => $store] = $this->registerMerchantWithStore(SubscriptionPlan::Grow);
        Auth::guard('sanctum')->forgetUser();

        $res = $this->postJson(
            "/api/v1/merchant/stores/{$store->id}/ai/product-content",
            ['type' => 'all', 'product_name' => 'Mug'],
            ['Authorization' => "Bearer {$token}"]
        );

        $res->assertStatus(403);
    }

    public function test_grow_stub_generates_content_and_logs(): void
    {
        $this->enablePlatformAi();
        ['token' => $token, 'store' => $store] = $this->registerMerchantWithStore(SubscriptionPlan::Grow);
        Auth::guard('sanctum')->forgetUser();

        $res = $this->postJson(
            "/api/v1/merchant/stores/{$store->id}/ai/product-content",
            ['type' => 'all', 'product_name' => 'Ceramic Mug'],
            ['Authorization' => "Bearer {$token}"]
        );

        $res->assertStatus(200)
            ->assertJsonPath('data.content.meta_title', 'Stub SEO title under fifty chars')
            ->assertJsonPath('data.usage.plan', 'grow');

        $this->assertDatabaseCount('ai_execution_log', 1);
        $this->assertSame(1, AiUsage::query()->where('store_id', $store->id)->value('requests_used'));
    }

    public function test_openai_http_path_parses_json(): void
    {
        $this->enablePlatformAi();
        config(['services.openai.api_key' => 'sk-test']);
        Http::fake([
            'https://api.openai.com/v1/chat/completions' => Http::response([
                'choices' => [[
                    'message' => [
                        'content' => json_encode([
                            'meta_title' => 'HTTP Title',
                            'meta_description' => 'HTTP meta',
                            'seo_keywords' => ['a', 'b', 'c', 'd', 'e'],
                            'short_description' => 'Short',
                            'description' => '<p>Long</p>',
                        ]),
                    ],
                ]],
                'usage' => ['prompt_tokens' => 10, 'completion_tokens' => 20],
            ], 200),
        ]);

        ['token' => $token, 'store' => $store] = $this->registerMerchantWithStore(SubscriptionPlan::Grow);
        Auth::guard('sanctum')->forgetUser();

        $res = $this->postJson(
            "/api/v1/merchant/stores/{$store->id}/ai/product-content",
            ['type' => 'all', 'product_name' => 'API Mug'],
            ['Authorization' => "Bearer {$token}"]
        );

        $res->assertStatus(200)->assertJsonPath('data.content.meta_title', 'HTTP Title');
        Http::assertSentCount(1);
    }

    public function test_monthly_request_limit_returns_429(): void
    {
        $this->enablePlatformAi();
        ['token' => $token, 'store' => $store] = $this->registerMerchantWithStore(SubscriptionPlan::Grow);
        AiUsage::query()->create([
            'store_id' => $store->id,
            'month_year' => now()->format('Y-m'),
            'requests_used' => 50,
            'requests_limit' => 50,
        ]);
        Auth::guard('sanctum')->forgetUser();

        $res = $this->postJson(
            "/api/v1/merchant/stores/{$store->id}/ai/product-content",
            ['type' => 'description', 'product_name' => 'X'],
            ['Authorization' => "Bearer {$token}"]
        );

        $res->assertStatus(429);
    }

    public function test_product_must_belong_to_store(): void
    {
        $this->enablePlatformAi();
        ['token' => $token, 'store' => $store] = $this->registerMerchantWithStore(SubscriptionPlan::Grow);
        $otherRes = $this->postJson(
            '/api/v1/merchant/stores',
            [
                'name' => 'Other AI Shop',
                'slug' => 'other-ai-shop',
                'theme' => 'fashion',
            ],
            ['Authorization' => "Bearer {$token}"]
        );
        $otherRes->assertStatus(201);
        $otherStore = Store::query()->findOrFail($otherRes->json('data.id'));
        $cat = Category::query()->create([
            'store_id' => $otherStore->id,
            'name' => 'Other',
            'slug' => 'other',
            'sort_order' => 0,
            'is_active' => true,
        ]);
        $product = Product::query()->create([
            'store_id' => $otherStore->id,
            'category_id' => $cat->id,
            'name' => 'Leak',
            'slug' => 'leak',
            'price' => 9.99,
            'quantity' => 1,
            'track_quantity' => true,
            'allow_backorder' => false,
            'is_active' => true,
        ]);
        Auth::guard('sanctum')->forgetUser();

        $res = $this->postJson(
            "/api/v1/merchant/stores/{$store->id}/ai/product-content",
            ['type' => 'all', 'product_id' => $product->id],
            ['Authorization' => "Bearer {$token}"]
        );

        $res->assertStatus(422);
    }
}
