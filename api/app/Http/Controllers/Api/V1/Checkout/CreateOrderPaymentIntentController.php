<?php

namespace App\Http\Controllers\Api\V1\Checkout;

use App\Http\Controllers\Controller;
use App\Http\Requests\Storefront\CreateOrderPaymentIntentRequest;
use App\Models\Order;
use App\Models\Store;
use App\Services\Stripe\StripePaymentIntentService;
use Illuminate\Http\JsonResponse;

class CreateOrderPaymentIntentController extends Controller
{
    public function __invoke(
        CreateOrderPaymentIntentRequest $request,
        Store $store,
        Order $order,
        StripePaymentIntentService $stripe,
    ): JsonResponse {
        abort_unless($store->is_active, 404);
        abort_unless((string) $order->store_id === (string) $store->id, 404);

        $order->loadMissing('customer');

        $email = strtolower(trim((string) $request->validated('customer_email')));
        $customerEmail = strtolower(trim((string) ($order->customer?->email ?? '')));
        abort_unless($customerEmail !== '' && $email === $customerEmail, 403);

        $result = $stripe->createOrRetrieveForOrder($order);

        return response()->json([
            'data' => [
                'client_secret' => $result['client_secret'],
                'payment_intent_id' => $result['payment_intent_id'],
            ],
        ]);
    }
}
