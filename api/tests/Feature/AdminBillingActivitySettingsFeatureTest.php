<?php

namespace Tests\Feature;

use App\Enums\AppRole;
use App\Models\PlatformAuditEvent;
use App\Models\Store;
use App\Models\SubscriptionInvoice;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminBillingActivitySettingsFeatureTest extends TestCase
{
    use RefreshDatabase;

    private function adminToken(): string
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Admin',
            'email' => 'admin-billing@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => AppRole::Admin->value,
        ]);
        $response->assertStatus(201);

        return $response->json('token');
    }

    public function test_admin_can_list_subscription_invoices(): void
    {
        $token = $this->adminToken();
        $owner = User::factory()->create();
        $store = Store::query()->create([
            'owner_id' => $owner->id,
            'name' => 'Sub Store',
            'slug' => 'sub-store',
            'is_active' => true,
        ]);

        SubscriptionInvoice::query()->create([
            'store_id' => $store->id,
            'invoice_number' => 'INV-100',
            'amount' => 29.99,
            'currency' => 'USD',
            'status' => 'open',
            'period_start' => now()->subMonth(),
            'period_end' => now(),
            'due_date' => now()->addWeek(),
        ]);

        $res = $this->getJson('/api/v1/admin/subscription-invoices', [
            'Authorization' => "Bearer {$token}",
        ]);
        $res->assertStatus(200);
        $res->assertJsonPath('data.0.invoice_number', 'INV-100');
        $res->assertJsonPath('data.0.store.slug', 'sub-store');
    }

    public function test_admin_can_read_and_update_platform_settings(): void
    {
        $token = $this->adminToken();

        $get = $this->getJson('/api/v1/admin/platform-settings', [
            'Authorization' => "Bearer {$token}",
        ]);
        $get->assertStatus(200);
        $keys = collect($get->json('data'))->pluck('setting_key')->all();
        $this->assertContains('platform.support_email', $keys);

        $patch = $this->patchJson(
            '/api/v1/admin/platform-settings',
            [
                'settings' => [
                    'platform.support_email' => 'support@example.com',
                    'platform.maintenance_message' => 'We are upgrading.',
                ],
            ],
            ['Authorization' => "Bearer {$token}"]
        );
        $patch->assertStatus(200);
        $rows = collect($patch->json('data'))->keyBy('setting_key');
        $this->assertSame('support@example.com', $rows->get('platform.support_email')['setting_value']);
        $this->assertSame('We are upgrading.', $rows->get('platform.maintenance_message')['setting_value']);

        $this->assertDatabaseHas('subscription_settings', [
            'setting_key' => 'platform.support_email',
            'setting_value' => 'support@example.com',
        ]);

        $this->assertSame(1, PlatformAuditEvent::query()->where('action', 'admin.platform_settings.updated')->count());
    }

    public function test_admin_can_list_activity_after_store_update(): void
    {
        $token = $this->adminToken();

        $owner = User::factory()->create();
        $store = Store::query()->create([
            'owner_id' => $owner->id,
            'name' => 'Audit Store',
            'slug' => 'audit-store',
            'is_active' => true,
        ]);

        $this->patchJson(
            "/api/v1/admin/stores/{$store->id}",
            ['is_active' => false],
            ['Authorization' => "Bearer {$token}"]
        )->assertStatus(200);

        $act = $this->getJson('/api/v1/admin/activity', [
            'Authorization' => "Bearer {$token}",
        ]);
        $act->assertStatus(200);
        $actions = collect($act->json('data'))->pluck('action');
        $this->assertTrue($actions->contains('admin.store.updated'));
    }

    public function test_merchant_cannot_access_billing_activity_settings(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Merchant',
            'email' => 'merchant-billing@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => AppRole::Merchant->value,
        ]);
        $response->assertStatus(201);
        $token = $response->json('token');

        foreach ([
            '/api/v1/admin/subscription-invoices',
            '/api/v1/admin/platform-settings',
            '/api/v1/admin/activity',
        ] as $path) {
            $this->getJson($path, ['Authorization' => "Bearer {$token}"])->assertStatus(403);
        }

        $this->patchJson(
            '/api/v1/admin/platform-settings',
            ['settings' => ['platform.support_email' => 'x@y.com']],
            ['Authorization' => "Bearer {$token}"]
        )->assertStatus(403);
    }

    public function test_platform_settings_rejects_unknown_keys(): void
    {
        $token = $this->adminToken();

        $this->patchJson(
            '/api/v1/admin/platform-settings',
            ['settings' => ['evil.key' => 'nope']],
            ['Authorization' => "Bearer {$token}"]
        )->assertStatus(422);
    }
}
