<?php

namespace App\Http\Controllers\Storefront;

use App\Http\Controllers\Controller;
use App\Services\CheckoutService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class CheckoutController extends Controller
{
    public function __construct(private CheckoutService $checkoutService) {}

    protected function resolveStore(string $storeSlug)
    {
        return \App\Models\Store::where('slug', $storeSlug)
            ->orWhere('subdomain', $storeSlug)
            ->where('is_active', true)
            ->firstOrFail();
    }

    /** POST /api/storefront/{storeSlug}/checkout/calculate */
    public function calculate(Request $request, string $storeSlug): JsonResponse
    {
        $store     = $this->resolveStore($storeSlug);
        $validated = $request->validate([
            'items'              => 'required|array',
            'items.*.product_id' => 'required|string',
            'items.*.variant_id' => 'nullable|string',
            'items.*.quantity'   => 'required|integer|min:1',
            'shipping_method_id' => 'nullable|string',
            'discount_code'      => 'nullable|string',
        ]);

        $result = $this->checkoutService->calculate($store, $validated);

        return response()->json($result);
    }

    /** POST /api/storefront/{storeSlug}/checkout/create */
    public function create(Request $request, string $storeSlug): JsonResponse
    {
        $store     = $this->resolveStore($storeSlug);
        $validated = $request->validate([
            'session_key'          => 'required|string',
            'items'                => 'required|array',
            'items.*.product_id'   => 'required|string',
            'items.*.variant_id'   => 'nullable|string',
            'items.*.quantity'     => 'required|integer|min:1',
            'shipping_method_id'   => 'nullable|string',
            'payment_method'       => 'required|string',
            'discount_code'        => 'nullable|string',
            'shipping_address'     => 'required|array',
            'shipping_address.first_name'   => 'required|string',
            'shipping_address.last_name'    => 'required|string',
            'shipping_address.email'        => 'required|email',
            'shipping_address.phone'        => 'required|string',
            'shipping_address.address_line1'=> 'required|string',
            'shipping_address.city'         => 'required|string',
            'notes'                => 'nullable|string',
        ]);

        $order = $this->checkoutService->createOrder($store, $validated);

        return response()->json($order->load(['items', 'customer']), 201);
    }

    /** GET /api/storefront/{storeSlug}/orders/{orderNumber}/track */
    public function track(string $storeSlug, string $orderNumber): JsonResponse
    {
        $store = $this->resolveStore($storeSlug);
        $order = $store->orders()
            ->where('order_number', $orderNumber)
            ->with(['items.product', 'statusHistory', 'shippingLabels'])
            ->firstOrFail();

        return response()->json($order);
    }
}
