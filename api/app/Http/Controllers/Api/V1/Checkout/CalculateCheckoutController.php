<?php

namespace App\Http\Controllers\Api\V1\Checkout;

use App\Actions\Checkout\CalculateCheckoutAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Storefront\CalculateCheckoutRequest;
use App\Http\Resources\CheckoutCalculationResource;
use App\Models\Store;
use Illuminate\Http\JsonResponse;

class CalculateCheckoutController extends Controller
{
    public function __invoke(CalculateCheckoutRequest $request, Store $store, CalculateCheckoutAction $action): JsonResponse
    {
        abort_unless($store->is_active, 404);

        $data = $request->validated();

        $result = $action->execute(
            $store,
            $data['items'],
            $data['shipping_method_id'] ?? null,
            $data['discount_code'] ?? null,
            $data['currency'] ?? 'USD',
        );

        return CheckoutCalculationResource::make($result)->response();
    }
}
