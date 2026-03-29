<?php

namespace App\Http\Controllers\Api\V1\Merchant;

use App\Actions\Catalog\CreateProductAction;
use App\Actions\Catalog\UpdateProductAction;
use App\Http\Controllers\Concerns\AssertMerchantStoreScope;
use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\StoreProductRequest;
use App\Http\Requests\Merchant\UpdateProductRequest;
use App\Http\Resources\OperationOkResource;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use App\Models\Store;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProductController extends Controller
{
    use AssertMerchantStoreScope;

    public function index(Request $request, Store $store): AnonymousResourceCollection
    {
        $this->authorize('view', $store);
        $this->authorize('manageCatalog', $store);

        $products = Product::query()
            ->where('store_id', $store->id)
            ->with(['variants', 'category', 'extraCategories'])
            ->orderByDesc('created_at')
            ->paginate($request->integer('per_page', 24));

        return ProductResource::collection($products);
    }

    public function store(StoreProductRequest $request, Store $store, CreateProductAction $action): JsonResponse
    {
        $this->authorize('view', $store);
        $this->authorize('manageCatalog', $store);
        $this->authorize('create', Product::class);

        $product = $action->execute($store, $request->validated());

        return ProductResource::make($product->load(['variants', 'category', 'extraCategories']))->response()->setStatusCode(201);
    }

    public function show(Request $request, Store $store, Product $product): ProductResource
    {
        $this->assertProductBelongsToStore($store, $product);
        $this->authorize('view', $product);

        return ProductResource::make($product->load(['variants', 'category', 'extraCategories']));
    }

    public function update(UpdateProductRequest $request, Store $store, Product $product, UpdateProductAction $action): ProductResource
    {
        $this->assertProductBelongsToStore($store, $product);
        $this->authorize('update', $product);

        return ProductResource::make($action->execute($store, $product, $request->validated()));
    }

    public function destroy(Request $request, Store $store, Product $product): JsonResponse
    {
        $this->assertProductBelongsToStore($store, $product);
        $this->authorize('delete', $product);
        $product->delete();

        return OperationOkResource::make(null)->response();
    }
}
