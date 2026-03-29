<?php

namespace Tests\Feature;

use App\Enums\AppRole;
use App\Jobs\SendPlatformAnnouncementMailJob;
use App\Models\PlatformSupportTicket;
use App\Models\Store;
use App\Models\SubscriptionInvoice;
use App\Models\User;
use App\Models\UserRole;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Bus;
use Tests\TestCase;

class AdminPhaseDDepthFeatureTest extends TestCase
{
    use RefreshDatabase;

    private function adminToken(): string
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Admin',
            'email' => 'admin-phase-d@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => AppRole::Admin->value,
        ]);
        $response->assertStatus(201);

        return $response->json('token');
    }

    public function test_admin_analytics_cohorts_returns_shape(): void
    {
        $token = $this->adminToken();
        $res = $this->getJson('/api/v1/admin/analytics/cohorts', [
            'Authorization' => "Bearer {$token}",
        ]);
        $res->assertStatus(200);
        $res->assertJsonPath('data.window_days', 30);
        $this->assertIsArray($res->json('data.orders_by_status'));
    }

    public function test_admin_can_create_and_patch_subscription_invoice(): void
    {
        $token = $this->adminToken();
        $owner = User::factory()->create();
        $store = Store::query()->create([
            'owner_id' => $owner->id,
            'name' => 'Sub Store',
            'slug' => 'sub-store',
            'is_active' => true,
        ]);

        $create = $this->postJson('/api/v1/admin/subscription-invoices', [
            'store_id' => $store->id,
            'currency' => 'usd',
            'amount' => '49.99',
            'status' => 'open',
            'period_start' => now()->subMonth()->toIso8601String(),
            'period_end' => now()->toIso8601String(),
            'due_date' => now()->addWeek()->toIso8601String(),
        ], [
            'Authorization' => "Bearer {$token}",
        ]);
        $create->assertStatus(201);
        $create->assertJsonPath('data.currency', 'USD');
        $id = $create->json('data.id');

        $patch = $this->patchJson("/api/v1/admin/subscription-invoices/{$id}", [
            'status' => 'paid',
            'paid_at' => now()->toIso8601String(),
        ], [
            'Authorization' => "Bearer {$token}",
        ]);
        $patch->assertStatus(200)->assertJsonPath('data.status', 'paid');
        $this->assertNotNull(SubscriptionInvoice::query()->find($id)?->paid_at);
    }

    public function test_admin_broadcast_queues_jobs_for_merchants(): void
    {
        Bus::fake();

        $this->postJson('/api/v1/auth/register', [
            'name' => 'M1',
            'email' => 'm1-broadcast@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => AppRole::Merchant->value,
        ])->assertStatus(201);

        $token = $this->adminToken();

        $res = $this->postJson('/api/v1/admin/communications/broadcast', [
            'subject' => 'Hello',
            'body' => 'Test broadcast',
            'audience' => 'merchants',
        ], [
            'Authorization' => "Bearer {$token}",
        ]);
        $res->assertStatus(202);
        $res->assertJsonPath('data.queued', 1);
        Bus::assertDispatched(SendPlatformAnnouncementMailJob::class);
    }

    public function test_admin_support_ticket_crud_and_reply(): void
    {
        $token = $this->adminToken();

        $c = $this->postJson('/api/v1/admin/support-tickets', [
            'from_email' => 'cust@example.com',
            'subject' => 'Help',
            'body' => 'Need assistance',
        ], [
            'Authorization' => "Bearer {$token}",
        ]);
        $c->assertStatus(201);
        $id = $c->json('data.id');

        $this->patchJson("/api/v1/admin/support-tickets/{$id}", [
            'status' => 'closed',
        ], [
            'Authorization' => "Bearer {$token}",
        ])->assertStatus(200)->assertJsonPath('data.status', 'closed');

        $this->postJson("/api/v1/admin/support-tickets/{$id}/replies", [
            'body' => 'We resolved this.',
        ], [
            'Authorization' => "Bearer {$token}",
        ])->assertStatus(200);

        $ticket = PlatformSupportTicket::query()->findOrFail($id);
        $this->assertGreaterThanOrEqual(1, $ticket->messages()->count());
    }

    public function test_admin_demo_seed_creates_store_once(): void
    {
        $this->postJson('/api/v1/auth/register', [
            'name' => 'Merch',
            'email' => 'merch-demo@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => AppRole::Merchant->value,
        ])->assertStatus(201);

        $token = $this->adminToken();

        $first = $this->postJson('/api/v1/admin/demo/seed', [
            'confirm' => 'SEED_DEMO_MERCHANT_DATA',
        ], [
            'Authorization' => "Bearer {$token}",
        ]);
        $first->assertStatus(200);
        $this->assertTrue($first->json('data.created'));

        $second = $this->postJson('/api/v1/admin/demo/seed', [
            'confirm' => 'SEED_DEMO_MERCHANT_DATA',
        ], [
            'Authorization' => "Bearer {$token}",
        ]);
        $second->assertStatus(200);
        $this->assertFalse($second->json('data.created'));
    }

    public function test_admin_can_sync_user_roles(): void
    {
        $token = $this->adminToken();
        $u = User::factory()->create(['email' => 'role-target@example.com']);
        UserRole::query()->create(['user_id' => $u->id, 'role' => AppRole::Merchant]);

        $this->patchJson("/api/v1/admin/users/{$u->id}/roles", [
            'roles' => ['merchant', 'customer'],
        ], [
            'Authorization' => "Bearer {$token}",
        ])->assertStatus(200);

        $this->assertCount(2, $u->fresh()->roles);
    }

    public function test_admin_platform_settings_accepts_ai_keys(): void
    {
        $token = $this->adminToken();
        $this->patchJson('/api/v1/admin/platform-settings', [
            'settings' => [
                'platform.ai_enabled' => '1',
                'platform.ai_monthly_token_cap' => '100000',
            ],
        ], [
            'Authorization' => "Bearer {$token}",
        ])->assertStatus(200);

        $list = $this->getJson('/api/v1/admin/platform-settings', [
            'Authorization' => "Bearer {$token}",
        ]);
        $keys = collect($list->json('data'))->pluck('setting_key')->all();
        $this->assertContains('platform.ai_enabled', $keys);
    }

    public function test_merchant_cannot_hit_phase_d_depth_routes(): void
    {
        $r = $this->postJson('/api/v1/auth/register', [
            'name' => 'M',
            'email' => 'm-block@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => AppRole::Merchant->value,
        ]);
        $t = $r->json('token');

        $this->getJson('/api/v1/admin/analytics/cohorts', [
            'Authorization' => "Bearer {$t}",
        ])->assertStatus(403);

        $this->postJson('/api/v1/admin/communications/broadcast', [
            'subject' => 'x',
            'body' => 'y',
            'audience' => 'merchants',
        ], [
            'Authorization' => "Bearer {$t}",
        ])->assertStatus(403);
    }
}
