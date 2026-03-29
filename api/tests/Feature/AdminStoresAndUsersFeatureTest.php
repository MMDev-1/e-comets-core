<?php

namespace Tests\Feature;

use App\Enums\AppRole;
use App\Models\Store;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminStoresAndUsersFeatureTest extends TestCase
{
    use RefreshDatabase;

    private function adminToken(): string
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Admin',
            'email' => 'admin-stores-users@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => AppRole::Admin->value,
        ]);
        $response->assertStatus(201);

        return $response->json('token');
    }

    public function test_admin_can_list_and_show_stores(): void
    {
        $token = $this->adminToken();

        $owner = User::factory()->create();
        Store::query()->create([
            'owner_id' => $owner->id,
            'name' => 'Listed Store',
            'slug' => 'listed-store',
            'is_active' => true,
        ]);

        $list = $this->getJson('/api/v1/admin/stores', [
            'Authorization' => "Bearer {$token}",
        ]);
        $list->assertStatus(200);
        $list->assertJsonPath('data.0.slug', 'listed-store');

        $storeId = $list->json('data.0.id');
        $this->assertIsString($storeId);

        $show = $this->getJson("/api/v1/admin/stores/{$storeId}", [
            'Authorization' => "Bearer {$token}",
        ]);
        $show->assertStatus(200);
        $show->assertJsonPath('data.slug', 'listed-store');
        $show->assertJsonPath('data.owner.email', $owner->email);
    }

    public function test_admin_can_toggle_store_is_active(): void
    {
        $token = $this->adminToken();

        $owner = User::factory()->create();
        $store = Store::query()->create([
            'owner_id' => $owner->id,
            'name' => 'Toggle Store',
            'slug' => 'toggle-store',
            'is_active' => true,
        ]);

        $patch = $this->patchJson("/api/v1/admin/stores/{$store->id}", [
            'is_active' => false,
        ], [
            'Authorization' => "Bearer {$token}",
        ]);
        $patch->assertStatus(200);
        $patch->assertJsonPath('data.is_active', false);

        $this->assertFalse($store->fresh()->is_active);
    }

    public function test_admin_can_list_and_show_users(): void
    {
        $token = $this->adminToken();

        $u = User::factory()->create([
            'name' => 'Listed User',
            'email' => 'listed-user@example.com',
        ]);

        $list = $this->getJson('/api/v1/admin/users', [
            'Authorization' => "Bearer {$token}",
        ]);
        $list->assertStatus(200);
        $emails = collect($list->json('data'))->pluck('email')->all();
        $this->assertContains('listed-user@example.com', $emails);

        $show = $this->getJson("/api/v1/admin/users/{$u->id}", [
            'Authorization' => "Bearer {$token}",
        ]);
        $show->assertStatus(200);
        $show->assertJsonPath('data.email', 'listed-user@example.com');
    }

    public function test_merchant_cannot_access_admin_directory(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Merchant',
            'email' => 'merchant-block@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => AppRole::Merchant->value,
        ]);
        $response->assertStatus(201);
        $token = $response->json('token');

        $this->getJson('/api/v1/admin/stores', [
            'Authorization' => "Bearer {$token}",
        ])->assertStatus(403);

        $this->getJson('/api/v1/admin/users', [
            'Authorization' => "Bearer {$token}",
        ])->assertStatus(403);

        $u = User::factory()->create();
        $this->postJson("/api/v1/admin/users/{$u->id}/impersonate", [], [
            'Authorization' => "Bearer {$token}",
        ])->assertStatus(403);
    }
}
