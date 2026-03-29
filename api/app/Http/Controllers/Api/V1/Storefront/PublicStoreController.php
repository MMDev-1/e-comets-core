<?php

namespace App\Http\Controllers\Api\V1\Storefront;

use App\Actions\Storefront\PaginateStorefrontProductsAction;
use App\Actions\Storefront\ResolveActiveStoreBySlugAction;
use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Http\Resources\CmsPagePublicResource;
use App\Http\Resources\CmsPagePublicSummaryResource;
use App\Http\Resources\ProductResource;
use App\Http\Resources\StorePublicResource;
use App\Http\Resources\OrderResource;
use App\Models\CmsPage;
use App\Models\Order;
use App\Models\Product;
use App\Models\Store;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class PublicStoreController extends Controller
{
    public function __construct(
        private readonly ResolveActiveStoreBySlugAction $resolveStore,
        private readonly PaginateStorefrontProductsAction $paginateProducts,
    ) {}

    public function show(string $slug): StorePublicResource
    {
        $store = $this->resolveStore->execute($slug);

        return StorePublicResource::make($store);
    }

    public function categories(string $slug): AnonymousResourceCollection
    {
        $store = $this->resolveStore->execute($slug);

        $categories = $store->categories()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get();

        return CategoryResource::collection($categories);
    }

    public function products(Request $request, string $slug): AnonymousResourceCollection
    {
        $store = $this->resolveStore->execute($slug);

        return ProductResource::collection($this->paginateProducts->execute($store, $request));
    }

    public function product(string $slug, string $productSlug): ProductResource
    {
        $store = $this->resolveStore->execute($slug);

        $product = Product::query()
            ->where('store_id', $store->id)
            ->where('slug', $productSlug)
            ->where('is_active', true)
            ->with(['variants', 'category'])
            ->firstOrFail();

        return ProductResource::make($product);
    }

    public function cmsPages(string $slug): AnonymousResourceCollection
    {
        $store = $this->resolveStore->execute($slug);

        $pages = $store->cmsPages()
            ->where('is_published', true)
            ->orderBy('sort_order')
            ->orderBy('title')
            ->get();

        return CmsPagePublicSummaryResource::collection($pages);
    }

    public function cmsPage(string $slug, string $pageSlug): CmsPagePublicResource
    {
        $store = $this->resolveStore->execute($slug);

        $page = CmsPage::query()
            ->where('store_id', $store->id)
            ->where('slug', $pageSlug)
            ->where('is_published', true)
            ->firstOrFail();

        return CmsPagePublicResource::make($page);
    }

    public function resolveDomain(Request $request): JsonResponse
    {
        $host = strtolower(trim($request->query('host', '')));

        if (! $host) {
            return response()->json(['store' => null]);
        }

        // Try custom domain
        $store = Store::query()
            ->where('custom_domain', $host)
            ->where('domain_verified', true)
            ->where('is_active', true)
            ->first(['id', 'slug', 'subdomain', 'custom_domain', 'domain_verified', 'redirect_to_custom_domain']);

        if (! $store) {
            // Try subdomain (host like "mystore.e-comets.com" → subdomain "mystore")
            $parts = explode('.', $host);
            if (count($parts) >= 3) {
                $subdomain = $parts[0];
                $store = Store::query()
                    ->where('subdomain', $subdomain)
                    ->where('is_active', true)
                    ->first(['id', 'slug', 'subdomain', 'custom_domain', 'domain_verified', 'redirect_to_custom_domain']);
            }
        }

        return response()->json(['store' => $store]);
    }

    public function order(string $slug, string $orderId): OrderResource
    {
        $store = $this->resolveStore->execute($slug);

        $order = Order::query()
            ->where('store_id', $store->id)
            ->where('id', $orderId)
            ->with(['items', 'store'])
            ->firstOrFail();

        return OrderResource::make($order);
    }
}
