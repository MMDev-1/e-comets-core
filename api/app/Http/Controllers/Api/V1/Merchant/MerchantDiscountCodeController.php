<?php

namespace App\Http\Controllers\Api\V1\Merchant;

use App\Http\Controllers\Concerns\AssertMerchantStoreScope;
use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\StoreDiscountCodeRequest;
use App\Http\Requests\Merchant\UpdateDiscountCodeRequest;
use App\Http\Resources\DiscountCodeResource;
use App\Http\Resources\OperationOkResource;
use App\Models\DiscountCode;
use App\Models\Store;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class MerchantDiscountCodeController extends Controller
{
    use AssertMerchantStoreScope;

    public function index(Request $request, Store $store): AnonymousResourceCollection
    {
        $this->authorize('view', $store);

        $codes = DiscountCode::query()
            ->where('store_id', $store->id)
            ->orderByDesc('created_at')
            ->paginate($request->integer('per_page', 50));

        return DiscountCodeResource::collection($codes);
    }

    public function store(StoreDiscountCodeRequest $request, Store $store): JsonResponse
    {
        $this->authorize('manageCatalog', $store);

        $discount = DiscountCode::query()->create(array_merge(
            $request->validated(),
            ['store_id' => $store->id, 'used_count' => 0]
        ));

        return DiscountCodeResource::make($discount)->response()->setStatusCode(201);
    }

    public function show(Request $request, Store $store, DiscountCode $discount): DiscountCodeResource
    {
        $this->assertDiscountBelongsToStore($store, $discount);
        $this->authorize('view', $store);

        return DiscountCodeResource::make($discount);
    }

    public function update(UpdateDiscountCodeRequest $request, Store $store, DiscountCode $discount): DiscountCodeResource
    {
        $this->assertDiscountBelongsToStore($store, $discount);
        $this->authorize('manageCatalog', $store);

        $discount->update($request->validated());

        return DiscountCodeResource::make($discount->fresh());
    }

    public function destroy(Request $request, Store $store, DiscountCode $discount): JsonResponse
    {
        $this->assertDiscountBelongsToStore($store, $discount);
        $this->authorize('manageCatalog', $store);

        $discount->delete();

        return OperationOkResource::make(null)->response();
    }
}
