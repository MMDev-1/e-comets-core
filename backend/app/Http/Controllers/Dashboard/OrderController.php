<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderStatusHistory;
use App\Models\Store;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    /** GET /api/dashboard/orders */
    public function index(Request $request): JsonResponse
    {
        $store = $this->getStore($request);

        $query = $store->orders()->with(['customer', 'items', 'shippingMethod']);

        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }
        if ($request->filled('search')) {
            $q = $request->query('search');
            $query->where(fn($q2) =>
                $q2->where('order_number', 'like', "%{$q}%")
                   ->orWhereHas('customer', fn($c) =>
                       $c->where('email', 'like', "%{$q}%")
                        ->orWhere('first_name', 'like', "%{$q}%")
                   )
            );
        }
        if ($request->filled('date_from')) {
            $query->where('created_at', '>=', $request->query('date_from'));
        }
        if ($request->filled('date_to')) {
            $query->where('created_at', '<=', $request->query('date_to'));
        }

        $query->orderBy('created_at', 'desc');
        $perPage = min((int) $request->query('per_page', 20), 100);

        return response()->json($query->paginate($perPage));
    }

    /** GET /api/dashboard/orders/{id} */
    public function show(Request $request, string $id): JsonResponse
    {
        $store = $this->getStore($request);
        $order = $store->orders()
            ->with(['customer', 'items.product', 'items.variant', 'statusHistory', 'shippingLabels', 'shippingMethod'])
            ->findOrFail($id);

        return response()->json($order);
    }

    /** PUT /api/dashboard/orders/{id} */
    public function update(Request $request, string $id): JsonResponse
    {
        $store = $this->getStore($request);
        $order = $store->orders()->findOrFail($id);

        $validated = $request->validate([
            'status'         => 'sometimes|in:pending,confirmed,processing,shipped,delivered,canceled,refunded',
            'notes'          => 'nullable|string',
            'refund_status'  => 'nullable|in:none,pending,partial,full',
            'refund_amount'  => 'nullable|numeric|min:0',
            'refund_reason'  => 'nullable|string',
            'tracking_number'=> 'nullable|string',
        ]);

        DB::transaction(function () use ($order, $validated, $request) {
            $oldStatus = $order->status;

            // Handle status-specific timestamps
            if (isset($validated['status'])) {
                match ($validated['status']) {
                    'shipped'   => $validated['shipped_at']   = now(),
                    'delivered' => $validated['delivered_at'] = now(),
                    'canceled'  => $validated['canceled_at']  = now(),
                    'refunded'  => $validated['refunded_at']  = now(),
                    default     => null,
                };
            }

            $order->update($validated);

            // Log status change
            if (isset($validated['status']) && $validated['status'] !== $oldStatus) {
                OrderStatusHistory::create([
                    'order_id'   => $order->id,
                    'status'     => $validated['status'],
                    'created_by' => $request->user()->id,
                ]);
            }

            // Add tracking number as shipping label if provided
            if (!empty($validated['tracking_number'])) {
                $order->shippingLabels()->updateOrCreate(
                    ['order_id' => $order->id],
                    ['carrier' => 'manual', 'tracking_number' => $validated['tracking_number']]
                );
            }
        });

        return response()->json($order->fresh()->load(['customer', 'items', 'statusHistory', 'shippingLabels']));
    }

    /** GET /api/dashboard/orders/{id}/invoice */
    public function invoice(Request $request, string $id): JsonResponse
    {
        $store = $this->getStore($request);
        $order = $store->orders()->with(['customer', 'items.product', 'items.variant', 'store'])->findOrFail($id);

        return response()->json([
            'order'   => $order,
            'store'   => $order->store,
            'invoice' => [
                'number'   => "INV-{$order->order_number}",
                'date'     => $order->created_at,
                'due_date' => $order->created_at,
            ],
        ]);
    }

    private function getStore(Request $request): Store
    {
        return $request->user()->stores()->firstOrFail();
    }
}
