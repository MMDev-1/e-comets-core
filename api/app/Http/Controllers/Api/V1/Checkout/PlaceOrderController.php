<?php

namespace App\Http\Controllers\Api\V1\Checkout;

use App\Actions\Checkout\PlaceOrderAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Storefront\PlaceOrderRequest;
use App\Http\Resources\OrderResource;
use App\Models\Store;
use Illuminate\Http\JsonResponse;

class PlaceOrderController extends Controller
{
    public function __invoke(PlaceOrderRequest $request, Store $store, PlaceOrderAction $action): JsonResponse
    {
        abort_unless($store->is_active, 404);

        $order = $action->execute($store, $request->validated(), $request->user('sanctum'));

        return OrderResource::make($order)->response()->setStatusCode(201);
    }
}
