<?php

namespace App\Http\Controllers\Api\V1\Storefront;

use App\Http\Controllers\Controller;
use App\Http\Requests\Storefront\RecordAbandonedCartRequest;
use App\Models\AbandonedCart;
use App\Models\Store;
use Illuminate\Http\JsonResponse;

class RecordAbandonedCartController extends Controller
{
    public function __invoke(RecordAbandonedCartRequest $request, Store $store): JsonResponse
    {
        abort_unless($store->is_active, 404);

        $data = $request->validated();
        $email = strtolower($data['customer_email']);

        AbandonedCart::query()->updateOrCreate(
            [
                'store_id' => $store->id,
                'customer_email' => $email,
            ],
            [
                'customer_name' => $data['customer_name'] ?? null,
                'cart_items' => $data['cart_items'] ?? [],
                'cart_total' => $data['cart_total'] ?? 0,
                'currency' => $data['currency'] ?? 'USD',
                'session_id' => $data['session_id'] ?? null,
                'is_active' => true,
                'recovered_at' => null,
                'reminder_count' => 0,
                'reminder_sent_at' => null,
            ]
        );

        return response()->json(['ok' => true]);
    }
}
