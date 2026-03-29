<?php

namespace Tests\Feature;

use App\Enums\AppRole;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminOverviewFeatureTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_read_overview(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Admin User',
            'email' => 'admin-overview@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => AppRole::Admin->value,
        ]);
        $response->assertStatus(201);
        $token = $response->json('token');

        $this->getJson('/api/v1/admin/overview', [
            'Authorization' => "Bearer {$token}",
        ])->assertStatus(200)
            ->assertJsonStructure(['data' => ['stores_count', 'users_count']]);
    }

    public function test_merchant_cannot_read_admin_overview(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Merchant User',
            'email' => 'merchant-overview@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'role' => AppRole::Merchant->value,
        ]);
        $response->assertStatus(201);
        $token = $response->json('token');

        $this->getJson('/api/v1/admin/overview', [
            'Authorization' => "Bearer {$token}",
        ])->assertStatus(403);
    }
}
