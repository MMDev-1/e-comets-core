<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Actions\Merchant\UpdateMerchantOrderAction;
use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AdminPatchOrderRequest;
use App\Http\Resources\AdminOrderSummaryResource;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Services\Platform\PlatformAuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AdminPlatformOrderController extends Controller
{
    public function __construct(
        private readonly PlatformAuditLogger $audit,
    ) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Order::query()
            ->with([
                'store:id,name,slug',
                'customer:id,email',
            ])
            ->orderByDesc('created_at');

        if ($request->filled('store_id')) {
            $query->where('store_id', $request->string('store_id'));
        }

        $orders = $query->paginate($request->integer('per_page', 25));

        return AdminOrderSummaryResource::collection($orders);
    }

    public function show(Order $order): JsonResponse
    {
        $order->load(['items', 'store', 'customer', 'statusHistory']);

        return OrderResource::make($order)->response();
    }

    public function update(AdminPatchOrderRequest $request, Order $order, UpdateMerchantOrderAction $action): JsonResponse
    {
        $validated = $request->validated();
        $previous = $order->status;

        $updated = $action->execute(
            $order,
            OrderStatus::from($validated['status']),
            $request->user(),
            $validated['status_note'] ?? null,
        );

        if ($previous !== $updated->status) {
            $this->audit->log(
                $request->user(),
                'admin.order.updated',
                Order::class,
                (string) $updated->id,
                [
                    'from' => $previous->value,
                    'to' => $updated->status->value,
                    'store_id' => $updated->store_id,
                ]
            );
        }

        return OrderResource::make($updated)->response();
    }
}
