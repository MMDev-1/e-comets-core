<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\DiscountCode;
use App\Models\Product;
use App\Models\Store;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StorefrontFeatureTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @return array{user: User, store: Store, category: Category, activeProduct: Product, hiddenProduct: Product}
     */
    private function seedStorefront(): array
    {
        $user = User::factory()->create();

        $store = Store::query()->create([
            'owner_id' => $user->id,
            'name' => 'Public Store',
            'slug' => 'public-store',
            'is_active' => true,
        ]);

        $category = Category::query()->create([
            'store_id' => $store->id,
            'name' => 'Visible Cat',
            'slug' => 'visible-cat',
            'is_active' => true,
        ]);

        Category::query()->create([
            'store_id' => $store->id,
            'name' => 'Hidden Cat',
            'slug' => 'hidden-cat',
            'is_active' => false,
        ]);

        $activeProduct = Product::query()->create([
            'store_id' => $store->id,
            'category_id' => $category->id,
            'name' => 'Active Tee',
            'slug' => 'active-tee',
            'price' => 29.99,
            'is_active' => true,
        ]);

        $hiddenProduct = Product::query()->create([
            'store_id' => $store->id,
            'category_id' => $category->id,
            'name' => 'Draft Hoodie',
            'slug' => 'draft-hoodie',
            'price' => 49.00,
            'is_active' => false,
        ]);

        return compact('user', 'store', 'category', 'activeProduct', 'hiddenProduct');
    }

    public function test_storefront_store_show_returns_public_fields(): void
    {
        ['store' => $store] = $this->seedStorefront();

        $response = $this->getJson("/api/v1/storefront/stores/{$store->slug}");

        $response->assertStatus(200)
            ->assertJsonPath('data.slug', $store->slug)
            ->assertJsonPath('data.name', 'Public Store')
            ->assertJsonPath('data.theme', 'fashion')
            ->assertJsonPath('data.is_active', true);

        $sections = $response->json('data.homepage_sections');
        $this->assertIsArray($sections);
        $this->assertNotEmpty($sections);
    }

    public function test_storefront_categories_lists_only_active(): void
    {
        ['store' => $store] = $this->seedStorefront();

        $response = $this->getJson("/api/v1/storefront/stores/{$store->slug}/categories");

        $response->assertStatus(200);
        $names = collect($response->json('data'))->pluck('name')->all();
        $this->assertContains('Visible Cat', $names);
        $this->assertNotContains('Hidden Cat', $names);
    }

    public function test_storefront_products_excludes_inactive(): void
    {
        ['store' => $store, 'activeProduct' => $active] = $this->seedStorefront();

        $response = $this->getJson("/api/v1/storefront/stores/{$store->slug}/products");

        $response->assertStatus(200);
        $slugs = collect($response->json('data'))->pluck('slug')->all();
        $this->assertContains($active->slug, $slugs);
        $this->assertNotContains('draft-hoodie', $slugs);
    }

    public function test_storefront_product_detail_resolves_by_slug(): void
    {
        ['store' => $store, 'activeProduct' => $product] = $this->seedStorefront();

        $response = $this->getJson("/api/v1/storefront/stores/{$store->slug}/products/{$product->slug}");

        $response->assertStatus(200)
            ->assertJsonPath('data.slug', $product->slug)
            ->assertJsonPath('data.name', 'Active Tee');
    }

    public function test_storefront_inactive_store_is_not_visible(): void
    {
        ['store' => $store] = $this->seedStorefront();
        $store->update(['is_active' => false]);

        $this->getJson("/api/v1/storefront/stores/{$store->slug}")
            ->assertStatus(404);
    }

    public function test_storefront_hidden_product_returns_404(): void
    {
        ['store' => $store, 'hiddenProduct' => $hidden] = $this->seedStorefront();

        $this->getJson("/api/v1/storefront/stores/{$store->slug}/products/{$hidden->slug}")
            ->assertStatus(404);
    }

    public function test_discount_validate_accepts_active_code(): void
    {
        ['store' => $store] = $this->seedStorefront();

        DiscountCode::query()->create([
            'store_id' => $store->id,
            'code' => 'SAVE10',
            'discount_type' => 'percent',
            'discount_value' => 10,
            'minimum_order' => null,
            'is_active' => true,
        ]);

        $response = $this->postJson("/api/v1/storefront/stores/{$store->id}/discounts/validate", [
            'code' => 'save10',
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('valid', true)
            ->assertJsonPath('discount_type', 'percent');
        $this->assertEqualsWithDelta(10.0, (float) $response->json('discount_value'), 0.001);
    }

    public function test_discount_validate_rejects_unknown_code(): void
    {
        ['store' => $store] = $this->seedStorefront();

        $response = $this->postJson("/api/v1/storefront/stores/{$store->id}/discounts/validate", [
            'code' => 'nope',
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('valid', false)
            ->assertJsonPath('error', 'Invalid or expired code');
    }

    public function test_discount_validate_inactive_store_returns_404(): void
    {
        ['store' => $store] = $this->seedStorefront();
        $store->update(['is_active' => false]);

        $this->postJson("/api/v1/storefront/stores/{$store->id}/discounts/validate", [
            'code' => 'any',
        ])->assertStatus(404);
    }
}
