<?php

namespace App\Http\Controllers\Api\V1\Merchant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\ShopifyCredentialsRequest;
use App\Http\Requests\Merchant\ShopifySyncRequest;
use App\Http\Resources\ImportHistoryResource;
use App\Jobs\SyncShopifyProductsJob;
use App\Models\ImportHistory;
use App\Models\Store;
use App\Services\Integrations\ShopifyAdminClient;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use RuntimeException;

class StoreShopifyController extends Controller
{
    public function __construct(
        private readonly ShopifyAdminClient $shopify,
    ) {}

    public function showIntegration(Request $request, Store $store): JsonResponse
    {
        $this->authorize('update', $store);

        return response()->json([
            'data' => [
                'shopify_connected' => $store->hasShopifyIntegration(),
                'shopify_shop_domain' => $store->shopify_shop_domain,
            ],
        ]);
    }

    public function verify(ShopifyCredentialsRequest $request, Store $store): JsonResponse
    {
        $this->authorize('update', $store);

        $domain = $this->shopify->normalizeShopDomain($request->validated('shop_domain'));

        try {
            $shop = $this->shopify->verifyShop($domain, $request->validated('access_token'));
        } catch (RuntimeException $e) {
            abort(401, $e->getMessage());
        }

        return response()->json([
            'success' => true,
            'shop' => $shop,
            'normalized_shop_domain' => $domain,
        ]);
    }

    public function updateIntegration(ShopifyCredentialsRequest $request, Store $store): JsonResponse
    {
        $this->authorize('update', $store);

        $domain = $this->shopify->normalizeShopDomain($request->validated('shop_domain'));

        try {
            $this->shopify->verifyShop($domain, $request->validated('access_token'));
        } catch (RuntimeException $e) {
            abort(401, $e->getMessage());
        }

        $store->forceFill([
            'shopify_shop_domain' => $domain,
            'shopify_access_token' => $request->validated('access_token'),
        ])->save();

        return response()->json([
            'data' => [
                'shopify_connected' => true,
                'shopify_shop_domain' => $store->shopify_shop_domain,
            ],
        ]);
    }

    public function destroyIntegration(Request $request, Store $store): JsonResponse
    {
        $this->authorize('update', $store);

        $store->forceFill([
            'shopify_shop_domain' => null,
            'shopify_access_token' => null,
        ])->save();

        return response()->json(['ok' => true]);
    }

    public function sync(ShopifySyncRequest $request, Store $store): JsonResponse
    {
        $this->authorize('update', $store);

        if (! $store->hasShopifyIntegration()) {
            abort(422, 'Connect Shopify first (save credentials).');
        }

        $uploadImages = $request->boolean('upload_images');

        $import = ImportHistory::query()->create([
            'store_id' => $store->id,
            'file_name' => 'shopify-admin-api',
            'status' => 'running',
            'started_at' => now(),
            'options' => ['upload_images' => $uploadImages],
        ]);

        SyncShopifyProductsJob::dispatch($store->id, $import->id, $uploadImages);

        return ImportHistoryResource::make($import->fresh())->response()->setStatusCode(202);
    }

    public function importIndex(Request $request, Store $store): JsonResponse
    {
        $this->authorize('update', $store);

        $rows = ImportHistory::query()
            ->where('store_id', $store->id)
            ->where('file_name', 'shopify-admin-api')
            ->orderByDesc('created_at')
            ->limit(25)
            ->get();

        return response()->json([
            'data' => ImportHistoryResource::collection($rows),
        ]);
    }

    public function importShow(Request $request, Store $store, ImportHistory $importHistory): ImportHistoryResource
    {
        $this->authorize('update', $store);

        if ($importHistory->store_id !== $store->id) {
            abort(404);
        }

        return ImportHistoryResource::make($importHistory);
    }
}
