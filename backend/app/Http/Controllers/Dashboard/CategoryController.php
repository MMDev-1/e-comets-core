<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Store;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    /** GET /api/dashboard/categories */
    public function index(Request $request): JsonResponse
    {
        $store      = $this->getStore($request);
        $categories = $store->categories()
            ->with('children')
            ->whereNull('parent_id')
            ->orderBy('sort_order')
            ->get();

        return response()->json($categories);
    }

    /** POST /api/dashboard/categories */
    public function store(Request $request): JsonResponse
    {
        $storeModel = $this->getStore($request);

        $validated = $request->validate([
            'name'               => 'required|string|max:255',
            'description'        => 'nullable|string',
            'image_url'          => 'nullable|string',
            'wallpaper_url'      => 'nullable|string',
            'icon'               => 'nullable|string',
            'parent_id'          => 'nullable|string|exists:categories,id',
            'sort_order'         => 'nullable|integer',
            'is_active'          => 'nullable|boolean',
            'show_in_mega_menu'  => 'nullable|boolean',
        ]);

        $slug = $this->generateSlug($validated['name'], $storeModel->id);

        $category = $storeModel->categories()->create(array_merge($validated, ['slug' => $slug]));

        return response()->json($category, 201);
    }

    /** PUT /api/dashboard/categories/{id} */
    public function update(Request $request, string $id): JsonResponse
    {
        $storeModel = $this->getStore($request);
        $category   = $storeModel->categories()->findOrFail($id);

        $validated = $request->validate([
            'name'               => 'sometimes|string|max:255',
            'description'        => 'nullable|string',
            'image_url'          => 'nullable|string',
            'wallpaper_url'      => 'nullable|string',
            'icon'               => 'nullable|string',
            'parent_id'          => 'nullable|string',
            'sort_order'         => 'nullable|integer',
            'is_active'          => 'nullable|boolean',
            'show_in_mega_menu'  => 'nullable|boolean',
        ]);

        $category->update($validated);

        return response()->json($category->fresh());
    }

    /** DELETE /api/dashboard/categories/{id} */
    public function destroy(Request $request, string $id): JsonResponse
    {
        $storeModel = $this->getStore($request);
        $category   = $storeModel->categories()->findOrFail($id);
        $category->delete();

        return response()->json(['message' => 'Category deleted.']);
    }

    private function getStore(Request $request): Store
    {
        return $request->user()->stores()->firstOrFail();
    }

    private function generateSlug(string $name, string $storeId): string
    {
        $base  = Str::slug($name);
        $slug  = $base;
        $count = 1;

        while (Category::where('store_id', $storeId)->where('slug', $slug)->exists()) {
            $slug = "{$base}-{$count}";
            $count++;
        }

        return $slug;
    }
}
