<?php

namespace App\Http\Controllers\Api\V1\Merchant;

use App\Http\Controllers\Concerns\AssertMerchantStoreScope;
use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\StoreStoreWebhookRequest;
use App\Http\Requests\Merchant\UpdateStoreWebhookRequest;
use App\Http\Resources\OperationOkResource;
use App\Http\Resources\StoreWebhookResource;
use App\Models\Store;
use App\Models\StoreWebhook;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class StoreWebhookController extends Controller
{
    use AssertMerchantStoreScope;

    public function index(Request $request, Store $store): AnonymousResourceCollection
    {
        $this->authorize('view', $store);

        $hooks = StoreWebhook::query()
            ->where('store_id', $store->id)
            ->orderByDesc('created_at')
            ->paginate($request->integer('per_page', 50));

        return StoreWebhookResource::collection($hooks);
    }

    public function store(StoreStoreWebhookRequest $request, Store $store): JsonResponse
    {
        $this->authorize('manageCatalog', $store);

        $hook = StoreWebhook::query()->create(array_merge(
            $request->validated(),
            ['store_id' => $store->id]
        ));

        return StoreWebhookResource::make($hook)->response()->setStatusCode(201);
    }

    public function show(Request $request, Store $store, StoreWebhook $webhook): StoreWebhookResource
    {
        $this->assertStoreWebhookBelongsToStore($store, $webhook);
        $this->authorize('view', $store);

        return StoreWebhookResource::make($webhook);
    }

    public function update(UpdateStoreWebhookRequest $request, Store $store, StoreWebhook $webhook): StoreWebhookResource
    {
        $this->assertStoreWebhookBelongsToStore($store, $webhook);
        $this->authorize('manageCatalog', $store);

        $webhook->update($request->validated());

        return StoreWebhookResource::make($webhook->fresh());
    }

    public function destroy(Request $request, Store $store, StoreWebhook $webhook): JsonResponse
    {
        $this->assertStoreWebhookBelongsToStore($store, $webhook);
        $this->authorize('manageCatalog', $store);

        $webhook->delete();

        return OperationOkResource::make(null)->response();
    }
}
