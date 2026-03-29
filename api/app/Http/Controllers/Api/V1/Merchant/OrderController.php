<?php

namespace App\Http\Controllers\Api\V1\Merchant;

use App\Actions\Merchant\CreateMerchantManualOrderAction;
use App\Actions\Merchant\UpdateMerchantOrderAction;
use App\Enums\OrderStatus;
use App\Http\Controllers\Concerns\AssertMerchantStoreScope;
use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\PatchMerchantOrderRequest;
use App\Http\Requests\Merchant\StoreManualOrderRequest;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Models\Store;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class OrderController extends Controller
{
    use AssertMerchantStoreScope;

    public function index(Request $request, Store $store): AnonymousResourceCollection
    {
        $this->authorize('view', $store);

        $orders = Order::query()
            ->where('store_id', $store->id)
            ->with(['items', 'customer'])
            ->orderByDesc('created_at')
            ->paginate($request->integer('per_page', 24));

        return OrderResource::collection($orders);
    }

    public function store(StoreManualOrderRequest $request, Store $store, CreateMerchantManualOrderAction $action): JsonResponse
    {
        $this->authorize('view', $store);
        $this->authorize('manageCatalog', $store);

        $order = $action->execute($store, $request->validated());

        return OrderResource::make($order)->response()->setStatusCode(201);
    }

    public function show(Request $request, Store $store, Order $order): OrderResource
    {
        $this->assertOrderBelongsToStore($store, $order);
        $this->authorize('view', $order);

        return OrderResource::make($order->load(['items', 'store', 'statusHistory.creator', 'customer']));
    }

    public function update(PatchMerchantOrderRequest $request, Store $store, Order $order, UpdateMerchantOrderAction $action): OrderResource
    {
        $this->assertOrderBelongsToStore($store, $order);
        $this->authorize('update', $order);

        $validated = $request->validated();

        $extra = array_intersect_key(
            $validated,
            array_flip(['paid_at', 'refund_amount', 'refund_reason', 'refund_status', 'refunded_at']),
        );

        return OrderResource::make($action->execute(
            $order,
            OrderStatus::from($validated['status']),
            $request->user(),
            $validated['status_note'] ?? null,
            $extra,
        ));
    }
}
