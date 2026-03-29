<?php

namespace App\Http\Controllers\Api\V1\Merchant;

use App\Http\Controllers\Concerns\AssertMerchantStoreScope;
use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\StoreCmsPageRequest;
use App\Http\Requests\Merchant\UpdateCmsPageRequest;
use App\Http\Resources\CmsPageResource;
use App\Http\Resources\OperationOkResource;
use App\Models\CmsPage;
use App\Models\Store;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CmsPageController extends Controller
{
    use AssertMerchantStoreScope;

    public function index(Request $request, Store $store): AnonymousResourceCollection
    {
        $this->authorize('view', $store);

        $pages = CmsPage::query()
            ->where('store_id', $store->id)
            ->orderBy('sort_order')
            ->orderBy('title')
            ->paginate($request->integer('per_page', 50));

        return CmsPageResource::collection($pages);
    }

    public function store(StoreCmsPageRequest $request, Store $store): JsonResponse
    {
        $this->authorize('manageCatalog', $store);

        $page = CmsPage::query()->create(array_merge(
            $request->validated(),
            ['store_id' => $store->id]
        ));

        return CmsPageResource::make($page)->response()->setStatusCode(201);
    }

    public function show(Request $request, Store $store, CmsPage $cmsPage): CmsPageResource
    {
        $this->assertCmsPageBelongsToStore($store, $cmsPage);
        $this->authorize('view', $store);

        return CmsPageResource::make($cmsPage);
    }

    public function update(UpdateCmsPageRequest $request, Store $store, CmsPage $cmsPage): CmsPageResource
    {
        $this->assertCmsPageBelongsToStore($store, $cmsPage);
        $this->authorize('manageCatalog', $store);

        $cmsPage->update($request->validated());

        return CmsPageResource::make($cmsPage->fresh());
    }

    public function destroy(Request $request, Store $store, CmsPage $cmsPage): JsonResponse
    {
        $this->assertCmsPageBelongsToStore($store, $cmsPage);
        $this->authorize('manageCatalog', $store);

        $cmsPage->delete();

        return OperationOkResource::make(null)->response();
    }
}
