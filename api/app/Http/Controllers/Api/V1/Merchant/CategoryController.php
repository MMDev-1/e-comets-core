<?php

namespace App\Http\Controllers\Api\V1\Merchant;

use App\Actions\Catalog\CreateCategoryAction;
use App\Actions\Catalog\UpdateCategoryAction;
use App\Http\Controllers\Concerns\AssertMerchantStoreScope;
use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\StoreCategoryRequest;
use App\Http\Requests\Merchant\UpdateCategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Http\Resources\OperationOkResource;
use App\Models\Category;
use App\Models\Store;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CategoryController extends Controller
{
    use AssertMerchantStoreScope;

    public function index(Request $request, Store $store): AnonymousResourceCollection
    {
        $this->authorize('view', $store);

        $perPage = $request->integer('per_page', 50);
        $categories = Category::query()
            ->where('store_id', $store->id)
            ->orderBy('sort_order')
            ->orderByDesc('created_at')
            ->paginate($perPage);

        return CategoryResource::collection($categories);
    }

    public function store(StoreCategoryRequest $request, Store $store, CreateCategoryAction $action): JsonResponse
    {
        $this->authorize('manageCatalog', $store);

        $category = $action->execute($store, $request->validated());

        return CategoryResource::make($category)->response()->setStatusCode(201);
    }

    public function show(Request $request, Store $store, Category $category): CategoryResource
    {
        $this->assertCategoryBelongsToStore($store, $category);
        $this->authorize('view', $store);

        return CategoryResource::make($category);
    }

    public function update(UpdateCategoryRequest $request, Store $store, Category $category, UpdateCategoryAction $action): CategoryResource
    {
        $this->assertCategoryBelongsToStore($store, $category);
        $this->authorize('manageCatalog', $store);

        return CategoryResource::make($action->execute($store, $category, $request->validated()));
    }

    public function destroy(Request $request, Store $store, Category $category): JsonResponse
    {
        $this->assertCategoryBelongsToStore($store, $category);
        $this->authorize('manageCatalog', $store);

        $category->delete();

        return OperationOkResource::make(null)->response();
    }
}
