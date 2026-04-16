<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\InventoryMovement;
use App\Models\Store;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class InventoryController extends Controller
{
    /** GET /api/dashboard/inventory */
    public function index(Request $request): JsonResponse
    {
        $store = $this->getStore($request);

        $query = $store->products()->with('variants');

        if ($request->filled('low_stock')) {
            $query->where('track_quantity', true)
                  ->where('quantity', '<=', (int) $request->query('low_stock', 5));
        }
        if ($request->filled('search')) {
            $q = $request->query('search');
            $query->where('name', 'like', "%{$q}%");
        }

        $perPage = min((int) $request->query('per_page', 20), 100);

        return response()->json($query->orderBy('quantity')->paginate($perPage));
    }

    /** PUT /api/dashboard/inventory/{productId} */
    public function update(Request $request, string $productId): JsonResponse
    {
        $store   = $this->getStore($request);
        $product = $store->products()->findOrFail($productId);

        $validated = $request->validate([
            'quantity'    => 'required|integer|min:0',
            'reason'      => 'nullable|string',
            'notes'       => 'nullable|string',
            'variant_id'  => 'nullable|string|exists:product_variants,id',
        ]);

        DB::transaction(function () use ($product, $validated, $store, $request) {
            $quantityBefore = $product->quantity;

            if (!empty($validated['variant_id'])) {
                $variant        = ProductVariant::findOrFail($validated['variant_id']);
                $quantityBefore = $variant->quantity;
                $variant->update(['quantity' => $validated['quantity']]);
            } else {
                $product->update(['quantity' => $validated['quantity']]);
            }

            // Log movement
            InventoryMovement::create([
                'store_id'        => $store->id,
                'product_id'      => $product->id,
                'variant_id'      => $validated['variant_id'] ?? null,
                'item_name'       => $product->name,
                'item_sku'        => $product->sku,
                'movement_type'   => 'correction',
                'quantity_before' => $quantityBefore,
                'quantity_change' => $validated['quantity'] - $quantityBefore,
                'quantity_after'  => $validated['quantity'],
                'reason'          => $validated['reason'] ?? 'Manual adjustment',
                'notes'           => $validated['notes'] ?? null,
                'created_by'      => $request->user()->id,
            ]);
        });

        return response()->json($product->fresh()->load('variants'));
    }

    /** GET /api/dashboard/inventory/movements */
    public function movements(Request $request): JsonResponse
    {
        $store = $this->getStore($request);

        $movements = $store->inventoryMovements ?? InventoryMovement::where('store_id', $store->id)
            ->with(['product', 'variant', 'creator'])
            ->orderBy('created_at', 'desc')
            ->paginate(50);

        return response()->json($movements);
    }

    private function getStore(Request $request): Store
    {
        return $request->user()->stores()->firstOrFail();
    }
}
