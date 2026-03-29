<?php

namespace App\Http\Controllers\Api\V1\Merchant;

use App\Actions\Merchant\GetStoreHomepageAction;
use App\Actions\Merchant\UpdateStoreHomepageAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\UpdateStoreHomepageRequest;
use App\Models\Store;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StoreHomepageController extends Controller
{
    public function show(Request $request, Store $store, GetStoreHomepageAction $action): JsonResponse
    {
        $this->authorize('view', $store);

        return response()->json([
            'data' => [
                'sections' => $action->execute($store),
            ],
        ]);
    }

    public function update(UpdateStoreHomepageRequest $request, Store $store, UpdateStoreHomepageAction $action): JsonResponse
    {
        $this->authorize('update', $store);

        /** @var list<array<string, mixed>> $sections */
        $sections = $request->validated('sections');
        $fresh = $action->execute($store, $sections);

        return response()->json([
            'data' => [
                'sections' => app(GetStoreHomepageAction::class)->execute($fresh),
            ],
        ]);
    }
}
