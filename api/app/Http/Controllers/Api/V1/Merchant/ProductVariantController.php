<?php

namespace App\Http\Controllers\Api\V1\Merchant;

use App\Actions\Catalog\CreateProductVariantAction;
use App\Actions\Catalog\UpdateProductVariantAction;
use App\Http\Controllers\Concerns\AssertMerchantStoreScope;
use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\StoreProductVariantRequest;
use App\Http\Requests\Merchant\UpdateProductVariantRequest;
use App\Http\Resources\OperationOkResource;
use App\Http\Resources\ProductVariantResource;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Store;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProductVariantController extends Controller
{
    use AssertMerchantStoreScope;

    public function index(Request $request, Store $store, Product $product): AnonymousResourceCollection
    {
        $this->assertProductBelongsToStore($store, $product);
        $this->authorize('view', $store);

        $perPage = $request->integer('per_page', 50);
        $variants = ProductVariant::query()
            ->where('product_id', $product->id)
            ->orderBy('created_at')
            ->paginate($perPage);

        return ProductVariantResource::collection($variants);
    }

    public function store(StoreProductVariantRequest $request, Store $store, Product $product, CreateProductVariantAction $action): JsonResponse
    {
        $this->assertProductBelongsToStore($store, $product);
        $this->authorize('manageCatalog', $store);

        $variant = $action->execute($product, $request->validated());

        return ProductVariantResource::make($variant)->response()->setStatusCode(201);
    }

    public function show(Request $request, Store $store, Product $product, ProductVariant $variant): ProductVariantResource
    {
        $this->assertProductBelongsToStore($store, $product);
        $this->assertVariantBelongsToProduct($product, $variant);
        $this->authorize('view', $store);

        return ProductVariantResource::make($variant);
    }

    public function update(UpdateProductVariantRequest $request, Store $store, Product $product, ProductVariant $variant, UpdateProductVariantAction $action): ProductVariantResource
    {
        $this->assertProductBelongsToStore($store, $product);
        $this->assertVariantBelongsToProduct($product, $variant);
        $this->authorize('manageCatalog', $store);

        return ProductVariantResource::make($action->execute($variant, $request->validated()));
    }

    public function destroy(Request $request, Store $store, Product $product, ProductVariant $variant): JsonResponse
    {
        $this->assertProductBelongsToStore($store, $product);
        $this->assertVariantBelongsToProduct($product, $variant);
        $this->authorize('manageCatalog', $store);

        $variant->delete();

        return OperationOkResource::make(null)->response();
    }
}
