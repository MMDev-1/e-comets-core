<?php

namespace App\Http\Controllers\Api\V1\Storefront;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Models\Store;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\ValidationException;

class OrderLookupController extends Controller
{
    public function byEmail(Request $request, Store $store): AnonymousResourceCollection
    {
        $email = strtolower(trim((string) $request->query('email', '')));
        if ($email === '' || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw ValidationException::withMessages([
                'email' => ['A valid email is required.'],
            ]);
        }

        $orders = Order::query()
            ->where('store_id', $store->id)
            ->whereHas('customer', fn ($q) => $q->whereRaw('LOWER(email) = ?', [$email]))
            ->with(['items', 'store'])
            ->orderByDesc('created_at')
            ->paginate($request->integer('per_page', 24));

        return OrderResource::collection($orders);
    }

    public function track(Request $request, Store $store, string $orderNumber): OrderResource
    {
        $email = strtolower(trim((string) $request->query('email', '')));
        if ($email === '' || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw ValidationException::withMessages([
                'email' => ['A valid email is required.'],
            ]);
        }

        $order = Order::query()
            ->where('store_id', $store->id)
            ->where('order_number', $orderNumber)
            ->whereHas('customer', fn ($q) => $q->whereRaw('LOWER(email) = ?', [$email]))
            ->with(['items', 'store'])
            ->firstOrFail();

        return OrderResource::make($order);
    }
}
