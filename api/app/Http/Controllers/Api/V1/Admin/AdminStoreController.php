<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AdminUpdateStoreRequest;
use App\Http\Resources\AdminStoreSummaryResource;
use App\Http\Resources\StoreResource;
use App\Models\Store;
use App\Services\Platform\PlatformAuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AdminStoreController extends Controller
{
    public function __construct(
        private readonly PlatformAuditLogger $audit,
    ) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $stores = Store::query()
            ->with('owner:id,name,email')
            ->orderByDesc('created_at')
            ->paginate($request->integer('per_page', 25));

        return AdminStoreSummaryResource::collection($stores);
    }

    public function show(Store $store): JsonResponse
    {
        $store->load('owner:id,name,email');

        $payload = StoreResource::make($store)->resolve(request());
        $payload['owner'] = $store->owner === null ? null : [
            'id' => $store->owner->id,
            'name' => $store->owner->name,
            'email' => $store->owner->email,
        ];

        return response()->json(['data' => $payload]);
    }

    public function update(AdminUpdateStoreRequest $request, Store $store): JsonResponse
    {
        $store->update($request->validated());
        $this->audit->log(
            $request->user(),
            'admin.store.updated',
            Store::class,
            (string) $store->id,
            $request->validated()
        );
        $store->load('owner:id,name,email');

        $payload = StoreResource::make($store)->resolve(request());
        $payload['owner'] = $store->owner === null ? null : [
            'id' => $store->owner->id,
            'name' => $store->owner->name,
            'email' => $store->owner->email,
        ];

        return response()->json(['data' => $payload]);
    }
}
