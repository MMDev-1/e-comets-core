<?php

namespace App\Http\Controllers\Api\V1\Merchant;

use App\Http\Controllers\Concerns\AssertMerchantStoreScope;
use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\StoreShippingMethodRequest;
use App\Http\Requests\Merchant\UpdateShippingMethodRequest;
use App\Http\Resources\OperationOkResource;
use App\Http\Resources\ShippingMethodResource;
use App\Models\ShippingMethod;
use App\Models\Store;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ShippingMethodController extends Controller
{
    use AssertMerchantStoreScope;

    public function index(Request $request, Store $store): AnonymousResourceCollection
    {
        $this->authorize('view', $store);

        $methods = ShippingMethod::query()
            ->where('store_id', $store->id)
            ->orderBy('sort_order')
            ->orderByDesc('created_at')
            ->paginate($request->integer('per_page', 50));

        return ShippingMethodResource::collection($methods);
    }

    public function store(StoreShippingMethodRequest $request, Store $store): JsonResponse
    {
        $this->authorize('manageCatalog', $store);

        $method = ShippingMethod::query()->create(array_merge(
            $request->validated(),
            ['store_id' => $store->id]
        ));

        return ShippingMethodResource::make($method)->response()->setStatusCode(201);
    }

    public function show(Request $request, Store $store, ShippingMethod $shippingMethod): ShippingMethodResource
    {
        $this->assertShippingMethodBelongsToStore($store, $shippingMethod);
        $this->authorize('view', $store);

        return ShippingMethodResource::make($shippingMethod);
    }

    public function update(UpdateShippingMethodRequest $request, Store $store, ShippingMethod $shippingMethod): ShippingMethodResource
    {
        $this->assertShippingMethodBelongsToStore($store, $shippingMethod);
        $this->authorize('manageCatalog', $store);

        $shippingMethod->update($request->validated());

        return ShippingMethodResource::make($shippingMethod->fresh());
    }

    public function destroy(Request $request, Store $store, ShippingMethod $shippingMethod): JsonResponse
    {
        $this->assertShippingMethodBelongsToStore($store, $shippingMethod);
        $this->authorize('manageCatalog', $store);

        $shippingMethod->delete();

        return OperationOkResource::make(null)->response();
    }
}
