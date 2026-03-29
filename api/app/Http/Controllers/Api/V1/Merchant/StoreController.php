<?php

namespace App\Http\Controllers\Api\V1\Merchant;

use App\Actions\Store\CreateStoreAction;
use App\Actions\Store\UpdateStoreAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\CreateStoreRequest;
use App\Http\Requests\Merchant\UpdateStoreRequest;
use App\Http\Resources\OperationOkResource;
use App\Http\Resources\StoreResource;
use App\Models\Store;
use App\Services\Tenancy\TenantAccessService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class StoreController extends Controller
{
    public function __construct(
        private readonly TenantAccessService $tenantAccess,
    ) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $user = $request->user();
        $this->tenantAccess->assertMerchantOrAdmin($user);

        $owned = Store::query()->where('owner_id', $user->id)->get();
        $staffStoreIds = $user->storeAccessGrants()->pluck('store_id');
        $staff = Store::query()->whereIn('id', $staffStoreIds)->get();

        $merged = $owned->merge($staff)->unique('id')->values();

        return StoreResource::collection($merged);
    }

    public function store(CreateStoreRequest $request, CreateStoreAction $action): JsonResponse
    {
        $store = $action->execute($request->user(), $request->validated());

        return StoreResource::make($store)->response()->setStatusCode(201);
    }

    public function show(Request $request, Store $store): StoreResource
    {
        $this->authorize('view', $store);

        return StoreResource::make($store);
    }

    public function update(UpdateStoreRequest $request, Store $store, UpdateStoreAction $action): StoreResource
    {
        $this->authorize('update', $store);

        return StoreResource::make($action->execute($store, $request->validated()));
    }

    public function destroy(Request $request, Store $store): JsonResponse
    {
        $this->authorize('delete', $store);
        $store->delete();

        return OperationOkResource::make(null)->response();
    }
}
