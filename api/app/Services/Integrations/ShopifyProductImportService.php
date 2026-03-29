<?php

namespace App\Services\Integrations;

use App\Models\Category;
use App\Models\ImportHistory;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Store;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;

/**
 * Imports Shopify Admin API products into catalog (legacy shopify-sync "sync-products" parity, with pagination).
 */
final class ShopifyProductImportService
{
    public function __construct(
        private readonly ShopifyAdminClient $shopify,
    ) {}

    public function run(Store $store, ImportHistory $import, bool $uploadImages): void
    {
        $store->refresh();
        if (! $store->hasShopifyIntegration()) {
            throw new RuntimeException('Shopify is not connected for this store.');
        }

        $domain = (string) $store->shopify_shop_domain;
        $token = (string) $store->shopify_access_token;

        $categoryCache = [];
        foreach ($store->categories()->get(['id', 'name', 'slug']) as $cat) {
            $categoryCache[Str::lower($cat->name)] = $cat->id;
            $categoryCache[Str::lower($cat->slug)] = $cat->id;
        }

        $imported = 0;
        $updated = 0;
        $failed = 0;
        $categoriesNew = 0;
        $variantsCount = 0;
        $imagesTouched = 0;
        $productIds = [];
        $errors = [];
        $total = 0;

        foreach ($this->shopify->iterateProducts($domain, $token) as $product) {
            $total++;
            $title = (string) ($product['title'] ?? 'Product');
            try {
                $result = $this->importOneProduct(
                    $store,
                    $product,
                    $uploadImages,
                    $categoryCache,
                    $categoriesNew,
                    $variantsCount,
                    $imagesTouched
                );
                $productIds[] = $result['id'];
                if ($result['was_update']) {
                    $updated++;
                } else {
                    $imported++;
                }
            } catch (Throwable $e) {
                $failed++;
                $errors[] = $title.': '.$e->getMessage();
            }
        }

        $import->forceFill([
            'status' => 'completed',
            'total_products' => $total,
            'imported' => $imported,
            'updated' => $updated,
            'failed' => $failed,
            'skipped' => 0,
            'product_ids' => $productIds,
            'options' => array_merge($import->options ?? [], [
                'categories_created' => $categoriesNew,
                'variants_written' => $variantsCount,
                'images_resolved' => $imagesTouched,
                'errors' => $errors,
            ]),
            'completed_at' => now(),
        ])->save();
    }

    /**
     * @param  array<string, string>  $categoryCache
     * @return array{id: string, was_update: bool}
     */
    private function importOneProduct(
        Store $store,
        array $product,
        bool $uploadImages,
        array &$categoryCache,
        int &$categoriesNew,
        int &$variantsCount,
        int &$imagesTouched,
    ): array {
        $shopifyId = (int) ($product['id'] ?? 0);
        if ($shopifyId < 1) {
            throw new RuntimeException('Missing Shopify product id.');
        }

        /** @var list<array<string, mixed>> $variants */
        $variants = $product['variants'] ?? [];
        if ($variants === []) {
            throw new RuntimeException('Product has no variants.');
        }

        /** @var list<array<string, mixed>> $images */
        $images = $product['images'] ?? [];
        /** @var list<array<string, mixed>> $options */
        $options = $product['options'] ?? [];

        $handle = (string) ($product['handle'] ?? 'product');
        $bodyHtml = (string) ($product['body_html'] ?? '');
        $status = (string) ($product['status'] ?? 'draft');
        $productType = trim((string) ($product['product_type'] ?? ''));

        $categoryId = $this->resolveCategoryId($store, $productType, $categoryCache, $categoriesNew);

        $imageUrls = $this->buildImageUrls($store, $images, $uploadImages, $handle, $imagesTouched);

        $baseVariant = $variants[0];
        $tags = $this->parseTags((string) ($product['tags'] ?? ''));
        $plain = $this->plainText($bodyHtml);

        $quantity = 0;
        foreach ($variants as $v) {
            $quantity += (int) ($v['inventory_quantity'] ?? 0);
        }

        return DB::transaction(function () use (
            $store,
            $shopifyId,
            $product,
            $categoryId,
            $imageUrls,
            $baseVariant,
            $tags,
            $plain,
            $bodyHtml,
            $quantity,
            $status,
            $variants,
            $options,
            $images,
            &$variantsCount,
            $handle,
        ): array {
            $existing = Product::query()
                ->where('store_id', $store->id)
                ->where('shopify_product_id', $shopifyId)
                ->first();

            $slug = $existing?->slug ?? $this->makeProductSlugForNew($store, $handle, $shopifyId);

            $payload = [
                'name' => (string) ($product['title'] ?? 'Product'),
                'slug' => $slug,
                'description' => $bodyHtml !== '' ? $bodyHtml : null,
                'short_description' => $plain !== '' ? Str::limit($plain, 200, '') : null,
                'price' => $this->money($baseVariant['price'] ?? '0'),
                'compare_at_price' => isset($baseVariant['compare_at_price']) && $baseVariant['compare_at_price'] !== null
                    ? $this->money((string) $baseVariant['compare_at_price'])
                    : null,
                'sku' => isset($baseVariant['sku']) && $baseVariant['sku'] !== '' ? (string) $baseVariant['sku'] : null,
                'quantity' => $quantity,
                'weight' => isset($baseVariant['weight']) ? (float) $baseVariant['weight'] : null,
                'images' => $imageUrls,
                'tags' => $tags,
                'category_id' => $categoryId,
                'is_active' => $status === 'active',
                'meta_title' => (string) ($product['title'] ?? 'Product'),
                'meta_description' => $plain !== '' ? Str::limit($plain, 160, '') : null,
                'seo_keywords' => array_slice($tags, 0, 5),
                'shopify_product_id' => $shopifyId,
            ];

            if ($existing) {
                $existing->fill($payload);
                $existing->save();
                $model = $existing;
                $wasUpdate = true;
            } else {
                $model = Product::query()->create([
                    ...$payload,
                    'store_id' => $store->id,
                    'track_quantity' => true,
                    'allow_backorder' => false,
                    'is_featured' => false,
                ]);
                $wasUpdate = false;
            }

            ProductVariant::query()->where('product_id', $model->id)->delete();

            $writeVariants = count($variants) > 1 || count($options) > 0;
            if ($writeVariants) {
                foreach ($variants as $variant) {
                    $variantImages = [];
                    $imageId = $variant['image_id'] ?? null;
                    if ($imageId !== null) {
                        $idx = $this->findImageIndex($images, (int) $imageId);
                        if ($idx >= 0 && isset($imageUrls[$idx])) {
                            $variantImages[] = $imageUrls[$idx];
                        }
                    }

                    $variantOptions = $this->variantOptionsMap($options, $variant);

                    ProductVariant::query()->create([
                        'product_id' => $model->id,
                        'name' => (string) ($variant['title'] ?? 'Default'),
                        'sku' => isset($variant['sku']) && $variant['sku'] !== '' ? (string) $variant['sku'] : null,
                        'price' => $this->variantPriceDiffers($baseVariant, $variant)
                            ? $this->money((string) ($variant['price'] ?? '0'))
                            : null,
                        'compare_at_price' => isset($variant['compare_at_price']) && $variant['compare_at_price'] !== null
                            ? $this->money((string) $variant['compare_at_price'])
                            : null,
                        'quantity' => (int) ($variant['inventory_quantity'] ?? 0),
                        'options' => $variantOptions,
                        'images' => $variantImages,
                        'is_active' => true,
                    ]);
                    $variantsCount++;
                }
            }

            if ($categoryId !== null) {
                $this->attachProductCategory($model->id, $categoryId);
            }

            return ['id' => $model->id, 'was_update' => $wasUpdate];
        });
    }

    /**
     * @param  array<string, string>  $categoryCache
     */
    private function resolveCategoryId(Store $store, string $productType, array &$categoryCache, int &$categoriesNew): ?string
    {
        if ($productType === '') {
            return null;
        }

        $key = Str::lower($productType);
        if (isset($categoryCache[$key])) {
            return $categoryCache[$key];
        }

        $baseSlug = Str::slug($productType) ?: 'category';
        $slug = $baseSlug;
        $n = 0;
        while (Category::query()->where('store_id', $store->id)->where('slug', $slug)->exists()) {
            $slug = $baseSlug.'-'.(++$n);
        }

        $cat = Category::query()->create([
            'store_id' => $store->id,
            'name' => $productType,
            'slug' => $slug,
            'is_active' => true,
            'sort_order' => 0,
        ]);

        $categoryCache[$key] = $cat->id;
        $categoriesNew++;

        return $cat->id;
    }

    /**
     * @param  list<array<string, mixed>>  $images
     * @return list<string>
     */
    private function buildImageUrls(Store $store, array $images, bool $uploadImages, string $handle, int &$imagesTouched): array
    {
        $urls = [];
        $position = 0;
        foreach ($images as $image) {
            $position++;
            $src = (string) ($image['src'] ?? '');
            if ($src === '') {
                continue;
            }

            if (! $uploadImages) {
                $urls[] = $src;

                continue;
            }

            try {
                $imgRes = Http::timeout(60)->get($src);
                if (! $imgRes->successful()) {
                    $urls[] = $src;

                    continue;
                }

                $ext = pathinfo(parse_url($src, PHP_URL_PATH) ?? '', PATHINFO_EXTENSION) ?: 'jpg';
                $ext = preg_replace('/[^a-z0-9]/i', '', $ext) ?: 'jpg';
                $path = 'shopify-imports/'.$store->id.'/'.$handle.'-'.$position.'.'.$ext;
                Storage::disk('public')->put($path, $imgRes->body());
                $urls[] = Storage::disk('public')->url($path);
                $imagesTouched++;
            } catch (Throwable) {
                $urls[] = $src;
            }
        }

        return $urls;
    }

    /**
     * @param  list<array<string, mixed>>  $images
     */
    private function findImageIndex(array $images, int $imageId): int
    {
        foreach ($images as $i => $img) {
            if ((int) ($img['id'] ?? 0) === $imageId) {
                return $i;
            }
        }

        return -1;
    }

    /**
     * @param  list<array<string, mixed>>  $options
     * @param  array<string, mixed>  $variant
     * @return array<string, string>
     */
    private function variantOptionsMap(array $options, array $variant): array
    {
        $map = [];
        if (isset($options[0], $variant['option1']) && $variant['option1'] !== null && $variant['option1'] !== '') {
            $map[(string) $options[0]['name']] = (string) $variant['option1'];
        }
        if (isset($options[1], $variant['option2']) && $variant['option2'] !== null && $variant['option2'] !== '') {
            $map[(string) $options[1]['name']] = (string) $variant['option2'];
        }
        if (isset($options[2], $variant['option3']) && $variant['option3'] !== null && $variant['option3'] !== '') {
            $map[(string) $options[2]['name']] = (string) $variant['option3'];
        }

        return $map;
    }

    /**
     * @param  array<string, mixed>  $base
     * @param  array<string, mixed>  $variant
     */
    private function variantPriceDiffers(array $base, array $variant): bool
    {
        $bp = $this->money((string) ($base['price'] ?? '0'));
        $vp = $this->money((string) ($variant['price'] ?? '0'));

        return abs((float) $bp - (float) $vp) > 0.00001;
    }

    private function makeProductSlugForNew(Store $store, string $handle, int $shopifyId): string
    {
        $base = Str::slug($handle);
        if ($base === '') {
            $base = 'product';
        }

        $candidate = $base.'-s'.$shopifyId;
        if (strlen($candidate) > 240) {
            $candidate = 's'.$shopifyId;
        }

        while (Product::query()->where('store_id', $store->id)->where('slug', $candidate)->exists()) {
            $candidate .= '-'.Str::lower(Str::random(3));
        }

        return $candidate;
    }

    private function money(string $value): string
    {
        return number_format((float) $value, 2, '.', '');
    }

    /**
     * @return list<string>
     */
    private function parseTags(string $tags): array
    {
        if ($tags === '') {
            return [];
        }

        return array_values(array_filter(array_map('trim', explode(',', $tags))));
    }

    private function plainText(string $html): string
    {
        $t = strip_tags($html);
        $t = preg_replace('/\s+/u', ' ', $t) ?? '';

        return trim($t);
    }

    private function attachProductCategory(string $productId, string $categoryId): void
    {
        $exists = DB::table('product_categories')
            ->where('product_id', $productId)
            ->where('category_id', $categoryId)
            ->exists();

        if ($exists) {
            return;
        }

        DB::table('product_categories')->insert([
            'id' => (string) Str::uuid(),
            'product_id' => $productId,
            'category_id' => $categoryId,
            'created_at' => now(),
        ]);
    }
}
