<?php

namespace Tests\Feature;

use App\Models\CmsPage;
use App\Models\Store;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StorefrontCmsFeatureTest extends TestCase
{
    use RefreshDatabase;

    public function test_storefront_lists_only_published_pages(): void
    {
        $user = User::factory()->create();
        $store = Store::query()->create([
            'owner_id' => $user->id,
            'name' => 'CMS Store',
            'slug' => 'cms-store',
            'is_active' => true,
        ]);

        CmsPage::query()->create([
            'store_id' => $store->id,
            'title' => 'Public',
            'slug' => 'public-page',
            'content' => 'Hello',
            'is_published' => true,
            'sort_order' => 0,
        ]);

        CmsPage::query()->create([
            'store_id' => $store->id,
            'title' => 'Draft',
            'slug' => 'draft-page',
            'content' => 'Secret',
            'is_published' => false,
            'sort_order' => 1,
        ]);

        $res = $this->getJson('/api/v1/storefront/stores/cms-store/pages');
        $res->assertStatus(200);
        $this->assertCount(1, $res->json('data'));
        $res->assertJsonPath('data.0.slug', 'public-page');
    }

    public function test_storefront_shows_published_page_by_slug(): void
    {
        $user = User::factory()->create();
        $store = Store::query()->create([
            'owner_id' => $user->id,
            'name' => 'CMS Store',
            'slug' => 'cms-store-2',
            'is_active' => true,
        ]);

        CmsPage::query()->create([
            'store_id' => $store->id,
            'title' => 'About',
            'slug' => 'about',
            'content' => '<p>About us</p>',
            'is_published' => true,
            'sort_order' => 0,
        ]);

        $res = $this->getJson('/api/v1/storefront/stores/cms-store-2/pages/about');
        $res->assertStatus(200);
        $res->assertJsonPath('data.slug', 'about');
        $res->assertJsonPath('data.content', '<p>About us</p>');
    }
}
