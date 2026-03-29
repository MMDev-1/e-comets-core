<?php

namespace App\Http\Controllers\Api\V1\Merchant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\GenerateProductAiContentRequest;
use App\Models\Product;
use App\Models\Store;
use App\Services\Ai\AiProductContentService;
use Illuminate\Http\JsonResponse;

class StoreAiController extends Controller
{
    public function generateProductContent(
        GenerateProductAiContentRequest $request,
        Store $store,
        AiProductContentService $service,
    ): JsonResponse {
        $this->authorize('update', $store);

        $user = $request->user();
        $v = $request->validated();

        $name = $v['product_name'] ?? null;
        $short = $v['short_description'] ?? null;
        $category = $v['category'] ?? null;

        if (isset($v['product_id'])) {
            $product = Product::query()->where('store_id', $store->id)->findOrFail($v['product_id']);
            $name = $product->name;
            $short = $short ?? $product->short_description;
            $category = $category ?? $product->category?->name;
        }

        $result = $service->generate($store, $user, $v['type'], (string) $name, $short, $category);

        return response()->json(['data' => $result]);
    }
}
