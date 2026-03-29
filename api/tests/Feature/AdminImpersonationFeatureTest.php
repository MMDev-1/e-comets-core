<?php

namespace Tests\Feature;

use App\Enums\AppRole;
use App\Models\PlatformAuditEvent;
use App\Models\User;
use App\Models\UserRole;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminImpersonationFeatureTest extends TestCase
{
    use RefreshDatabase;

    private function adminToken(): string
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Admin',
            'email' => 'admin-impersonate@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => AppRole::Admin->value,
        ]);
        $response->assertStatus(201);

        return $response->json('token');
    }

    private function merchantUser(): User
    {
        $user = User::factory()->create([
            'email' => 'merchant-target@example.com',
        ]);
        UserRole::query()->create([
            'user_id' => $user->id,
            'role' => AppRole::Merchant,
        ]);

        return $user->fresh();
    }

    public function test_admin_can_impersonate_merchant_and_use_merchant_api(): void
    {
        $adminToken = $this->adminToken();
        $merchant = $this->merchantUser();

        $res = $this->postJson("/api/v1/admin/users/{$merchant->id}/impersonate", [], [
            'Authorization' => "Bearer {$adminToken}",
        ]);
        $res->assertStatus(201);
        $res->assertJsonPath('user.email', 'merchant-target@example.com');
        $impersonationToken = $res->json('token');
        $this->assertIsString($impersonationToken);

        $this->getJson('/api/v1/merchant/stores', [
            'Authorization' => "Bearer {$impersonationToken}",
        ])->assertStatus(200);

        $this->assertSame(1, PlatformAuditEvent::query()->where('action', 'admin.user.impersonated')->count());
    }

    public function test_admin_cannot_impersonate_another_admin(): void
    {
        $adminToken = $this->adminToken();

        $otherAdmin = User::factory()->create(['email' => 'other-admin@example.com']);
        UserRole::query()->create([
            'user_id' => $otherAdmin->id,
            'role' => AppRole::Admin,
        ]);

        $this->postJson("/api/v1/admin/users/{$otherAdmin->id}/impersonate", [], [
            'Authorization' => "Bearer {$adminToken}",
        ])->assertStatus(403);
    }

    public function test_admin_cannot_impersonate_self(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Solo Admin',
            'email' => 'solo-admin@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => AppRole::Admin->value,
        ]);
        $response->assertStatus(201);
        $token = $response->json('token');
        $adminId = $response->json('user.id');

        $this->postJson("/api/v1/admin/users/{$adminId}/impersonate", [], [
            'Authorization' => "Bearer {$token}",
        ])->assertStatus(422);
    }

    public function test_merchant_cannot_impersonate(): void
    {
        $merchantReg = $this->postJson('/api/v1/auth/register', [
            'name' => 'Merchant',
            'email' => 'merchant-no-imp@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => AppRole::Merchant->value,
        ]);
        $merchantReg->assertStatus(201);
        $merchantToken = $merchantReg->json('token');

        $target = $this->merchantUser();

        $this->postJson("/api/v1/admin/users/{$target->id}/impersonate", [], [
            'Authorization' => "Bearer {$merchantToken}",
        ])->assertStatus(403);
    }
}
