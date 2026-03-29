<?php

namespace Tests\Feature;

use App\Enums\SubscriptionPlan;
use App\Models\Store;
use App\Models\StoreDomain;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class MerchantStoreDomainFeatureTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @return array{token: string, store: Store}
     */
    private function registerMerchantWithStore(): array
    {
        $reg = $this->postJson('/api/v1/auth/register', [
            'name' => 'Domain Merchant',
            'email' => 'domain@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => 'merchant',
        ]);
        $reg->assertStatus(201);
        $token = $reg->json('token');

        $storeRes = $this->postJson('/api/v1/merchant/stores', [
            'name' => 'Domain Shop',
            'slug' => 'domain-shop',
            'theme' => 'fashion',
        ], ['Authorization' => "Bearer {$token}"]);
        $storeRes->assertStatus(201);
        $store = Store::query()->findOrFail($storeRes->json('data.id'));

        return ['token' => $token, 'store' => $store];
    }

    public function test_starter_plan_cannot_register_custom_domain(): void
    {
        ['token' => $token, 'store' => $store] = $this->registerMerchantWithStore();
        Auth::guard('sanctum')->forgetUser();

        $res = $this->postJson(
            "/api/v1/merchant/stores/{$store->id}/domain",
            [
                'hostname' => 'shop.example.com',
                'use_cloudflare' => false,
            ],
            ['Authorization' => "Bearer {$token}"]
        );

        $res->assertStatus(403);
    }

    public function test_grow_plan_dns_register_and_verify(): void
    {
        ['token' => $token, 'store' => $store] = $this->registerMerchantWithStore();
        $store->forceFill(['subscription_plan' => SubscriptionPlan::Grow])->save();
        Auth::guard('sanctum')->forgetUser();

        $reg = $this->postJson(
            "/api/v1/merchant/stores/{$store->id}/domain",
            [
                'hostname' => 'shop.example.com',
                'use_cloudflare' => false,
            ],
            ['Authorization' => "Bearer {$token}"]
        );
        $reg->assertStatus(201);
        $tokenValue = StoreDomain::query()->where('store_id', $store->id)->value('verification_txt_value');
        $this->assertIsString($tokenValue);
        $this->assertNotSame('', $tokenValue);

        Http::fake(function (Request $request) use ($tokenValue) {
            $url = $request->url();
            if (! str_contains($url, 'cloudflare-dns.com')) {
                return Http::response('not found', 404);
            }
            parse_str((string) parse_url($url, PHP_URL_QUERY), $q);
            $name = $q['name'] ?? '';
            $type = $q['type'] ?? '';

            if ($type === 'TXT' && str_contains((string) $name, '_ecomets-verify.shop.example.com')) {
                return Http::response([
                    'Status' => 0,
                    'Answer' => [
                        ['type' => 16, 'data' => '"'.$tokenValue.'"'],
                    ],
                ], 200, ['Content-Type' => 'application/dns-json']);
            }

            if ($type === 'TXT' && $name === 'shop.example.com') {
                return Http::response(['Status' => 0, 'Answer' => []], 200, ['Content-Type' => 'application/dns-json']);
            }

            if ($type === 'A' && $name === 'shop.example.com') {
                return Http::response([
                    'Status' => 0,
                    'Answer' => [
                        ['type' => 1, 'data' => '185.158.133.1'],
                    ],
                ], 200, ['Content-Type' => 'application/dns-json']);
            }

            return Http::response(['Status' => 0, 'Answer' => []], 200, ['Content-Type' => 'application/dns-json']);
        });

        $verify = $this->postJson(
            "/api/v1/merchant/stores/{$store->id}/domain/verify-dns",
            [],
            ['Authorization' => "Bearer {$token}"]
        );
        $verify->assertStatus(200)->assertJsonPath('verified', true);

        $get = $this->getJson(
            "/api/v1/merchant/stores/{$store->id}/domain",
            ['Authorization' => "Bearer {$token}"]
        );
        $get->assertStatus(200)->assertJsonPath('data.status', 'verified');

        $del = $this->deleteJson(
            "/api/v1/merchant/stores/{$store->id}/domain",
            [],
            ['Authorization' => "Bearer {$token}"]
        );
        $del->assertStatus(200)->assertJsonPath('ok', true);
        $this->assertNull(Store::query()->find($store->id)?->custom_domain);
    }

    public function test_use_cloudflare_true_without_config_returns_422(): void
    {
        ['token' => $token, 'store' => $store] = $this->registerMerchantWithStore();
        $store->forceFill(['subscription_plan' => SubscriptionPlan::Grow])->save();
        Auth::guard('sanctum')->forgetUser();

        $res = $this->postJson(
            "/api/v1/merchant/stores/{$store->id}/domain",
            [
                'hostname' => 'shop.example.com',
                'use_cloudflare' => true,
            ],
            ['Authorization' => "Bearer {$token}"]
        );

        $res->assertStatus(422);
    }

    public function test_refresh_cloudflare_without_hostname_returns_404(): void
    {
        ['token' => $token, 'store' => $store] = $this->registerMerchantWithStore();
        $store->forceFill(['subscription_plan' => SubscriptionPlan::Grow])->save();
        Auth::guard('sanctum')->forgetUser();

        $res = $this->postJson(
            "/api/v1/merchant/stores/{$store->id}/domain/refresh-cloudflare",
            [],
            ['Authorization' => "Bearer {$token}"]
        );

        $res->assertStatus(404);
    }
}
