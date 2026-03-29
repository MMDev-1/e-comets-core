<?php

namespace App\Http\Controllers\Api\V1\Checkout;

use App\Actions\Checkout\ValidateDiscountCodeAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Storefront\ValidateDiscountCodeRequest;
use App\Http\Resources\DiscountCodeValidationResource;
use App\Models\Store;
use Illuminate\Http\JsonResponse;

class DiscountCodeController extends Controller
{
    public function validateCode(ValidateDiscountCodeRequest $request, Store $store, ValidateDiscountCodeAction $action): JsonResponse
    {
        abort_unless($store->is_active, 404);

        $payload = $action->execute($store, $request->validated('code'));

        return DiscountCodeValidationResource::make($payload)->response();
    }
}
