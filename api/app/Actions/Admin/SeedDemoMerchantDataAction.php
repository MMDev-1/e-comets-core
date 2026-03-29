<?php

namespace App\Actions\Admin;

use App\Enums\AppRole;
use App\Models\Product;
use App\Models\ShippingMethod;
use App\Models\Store;
use App\Models\User;
use Illuminate\Support\Str;

final class SeedDemoMerchantDataAction
{
    /**
     * @return array{store_id: string, created: bool, message: string}
     */
    public function execute(): array
    {
        $merchant = User::query()
            ->whereHas('roles', fn ($q) => $q->where('role', AppRole::Merchant))
            ->orderBy('created_at')
            ->first();

        if ($merchant === null) {
            return [
                'store_id' => '',
                'created' => false,
                'message' => 'No merchant user exists; register a merchant first.',
            ];
        }

        $suffix = Str::lower(Str::random(6));
        $slug = 'demo-showcase-'.$suffix;

        if (Store::query()->where('slug', 'like', 'demo-showcase-%')->exists()) {
            $existing = Store::query()->where('slug', 'like', 'demo-showcase-%')->first();

            return [
                'store_id' => (string) $existing->id,
                'created' => false,
                'message' => 'Demo store already exists for this environment.',
            ];
        }

        $store = Store::query()->create([
            'owner_id' => $merchant->id,
            'name' => 'Demo Showcase',
            'slug' => $slug,
            'is_active' => true,
        ]);

        Product::query()->create([
            'store_id' => $store->id,
            'category_id' => null,
            'name' => 'Demo product',
            'slug' => 'demo-product',
            'price' => 19.99,
            'quantity' => 100,
            'track_quantity' => false,
            'allow_backorder' => true,
            'is_active' => true,
        ]);

        ShippingMethod::query()->create([
            'store_id' => $store->id,
            'name' => 'Standard',
            'price' => 0,
            'is_active' => true,
        ]);

        return [
            'store_id' => (string) $store->id,
            'created' => true,
            'message' => 'Demo store, product, and shipping method created.',
        ];
    }
}
