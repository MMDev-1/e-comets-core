<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\InventoryMovement;
use App\Models\Store;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    /** GET /api/dashboard/products */
    public function index(Request $request): JsonResponse
    {
        $store = $this->getStore($request);

        $query = $store->products()->with(['variants', 'primaryCategory', 'labels']);

        // Filters
        if ($request->filled('search')) {
            $q = $request->query('search');
            $query->where(fn($q2) => $q2->where('name', 'like', "%{$q}%")->orWhere('sku', 'like', "%{$q}%"));
        }
        if ($request->filled('category_id')) {
            $query->where('category_id', $request->query('category_id'));
        }
        if ($request->filled('is_active')) {
            $query->where('is_active', filter_var($request->query('is_active'), FILTER_VALIDATE_BOOLEAN));
        }
        if ($request->filled('is_featured')) {
            $query->where('is_featured', true);
        }

        $sortBy  = $request->query('sort_by', 'created_at');
        $sortDir = $request->query('sort_dir', 'desc');
        $query->orderBy($sortBy, $sortDir);

        $perPage = min((int) $request->query('per_page', 20), 100);

        return response()->json($query->paginate($perPage));
    }

    /** POST /api/dashboard/products */
    public function store(Request $request): JsonResponse
    {
        $store = $this->getStore($request);

        $validated = $this->validateProduct($request);

        $product = null;

        DB::transaction(function () use ($store, $validated, &$product) {
            $slug = $this->generateSlug($validated['name'], $store->id);
            $validated['slug'] = $slug;

            $variantsData = $validated['variants'] ?? [];
            unset($validated['variants'], $validated['category_ids']);

            $product = $store->products()->create($validated);

            // Sync categories
            if (!empty($request->input('category_ids'))) {
                $product->categories()->sync($request->input('category_ids'));
            }

            // Create variants
            foreach ($variantsData as $variantData) {
                $product->variants()->create($variantData);
            }
        });

        return response()->json($product->load(['variants', 'categories', 'labels']), 201);
    }

    /** GET /api/dashboard/products/{id} */
    public function show(Request $request, string $id): JsonResponse
    {
        $store   = $this->getStore($request);
        $product = $store->products()->with(['variants', 'categories', 'labels', 'relatedProducts'])->findOrFail($id);

        return response()->json($product);
    }

    /** PUT /api/dashboard/products/{id} */
    public function update(Request $request, string $id): JsonResponse
    {
        $store   = $this->getStore($request);
        $product = $store->products()->findOrFail($id);

        $validated = $this->validateProduct($request, $id);

        DB::transaction(function () use ($product, $validated, $request) {
            $variantsData = $validated['variants'] ?? null;
            unset($validated['variants'], $validated['category_ids']);

            $product->update($validated);

            // Sync categories
            if ($request->has('category_ids')) {
                $product->categories()->sync($request->input('category_ids', []));
            }

            // Update variants if provided
            if ($variantsData !== null) {
                $existingIds = collect($variantsData)->pluck('id')->filter()->toArray();
                $product->variants()->whereNotIn('id', $existingIds)->delete();

                foreach ($variantsData as $variantData) {
                    if (!empty($variantData['id'])) {
                        ProductVariant::find($variantData['id'])?->update($variantData);
                    } else {
                        $product->variants()->create($variantData);
                    }
                }
            }
        });

        return response()->json($product->fresh()->load(['variants', 'categories', 'labels']));
    }

    /** DELETE /api/dashboard/products/{id} */
    public function destroy(Request $request, string $id): JsonResponse
    {
        $store   = $this->getStore($request);
        $product = $store->products()->findOrFail($id);
        $product->delete();

        return response()->json(['message' => 'Product deleted.']);
    }

    /** POST /api/dashboard/products/import (CSV bulk import) */
    public function import(Request $request): JsonResponse
    {
        $request->validate(['file' => 'required|file|mimes:csv,txt|max:10240']);

        $store  = $this->getStore($request);
        $file   = $request->file('file');
        $path   = $file->getRealPath();
        $handle = fopen($path, 'r');

        $headers   = fgetcsv($handle); // First row = headers
        $headers   = array_map('strtolower', array_map('trim', $headers));
        $imported  = 0;
        $updated   = 0;
        $skipped   = 0;
        $failed    = 0;

        DB::transaction(function () use ($handle, $headers, $store, &$imported, &$updated, &$skipped, &$failed) {
            while (($row = fgetcsv($handle)) !== false) {
                if (count($row) !== count($headers)) { $failed++; continue; }

                $data = array_combine($headers, $row);

                if (empty($data['name'])) { $skipped++; continue; }

                try {
                    $slug = $this->generateSlug($data['name'], $store->id);

                    $existing = $store->products()->where('sku', $data['sku'] ?? '')->first();

                    $productData = array_filter([
                        'name'              => $data['name'] ?? null,
                        'slug'              => $slug,
                        'description'       => $data['description'] ?? null,
                        'price'             => isset($data['price']) ? (float) $data['price'] : null,
                        'compare_at_price'  => isset($data['compare_at_price']) && $data['compare_at_price'] !== '' ? (float) $data['compare_at_price'] : null,
                        'sku'               => $data['sku'] ?? null,
                        'quantity'          => (int) ($data['quantity'] ?? 0),
                        'is_active'         => filter_var($data['is_active'] ?? true, FILTER_VALIDATE_BOOLEAN),
                    ], fn($v) => $v !== null);

                    if ($existing) {
                        $existing->update($productData);
                        $updated++;
                    } else {
                        $store->products()->create($productData);
                        $imported++;
                    }
                } catch (\Throwable $e) {
                    $failed++;
                }
            }
        });

        fclose($handle);

        return response()->json(compact('imported', 'updated', 'skipped', 'failed'));
    }

    // ─────────────────────────────────────────────
    // Helpers
    // ─────────────────────────────────────────────

    private function getStore(Request $request): Store
    {
        return $request->user()->stores()->firstOrFail();
    }

    private function validateProduct(Request $request, ?string $productId = null): array
    {
        return $request->validate([
            'name'              => 'required|string|max:255',
            'description'       => 'nullable|string',
            'short_description' => 'nullable|string',
            'price'             => 'required|numeric|min:0',
            'compare_at_price'  => 'nullable|numeric|min:0',
            'cost_price'        => 'nullable|numeric|min:0',
            'sku'               => 'nullable|string|max:100',
            'barcode'           => 'nullable|string|max:100',
            'quantity'          => 'nullable|integer|min:0',
            'track_quantity'    => 'nullable|boolean',
            'allow_backorder'   => 'nullable|boolean',
            'weight'            => 'nullable|numeric|min:0',
            'images'            => 'nullable|array',
            'info_sections'     => 'nullable|array',
            'is_active'         => 'nullable|boolean',
            'is_featured'       => 'nullable|boolean',
            'meta_title'        => 'nullable|string|max:255',
            'meta_description'  => 'nullable|string',
            'tags'              => 'nullable|array',
            'category_id'       => 'nullable|string',
            'category_ids'      => 'nullable|array',
            'countdown_ends_at' => 'nullable|date',
            'countdown_text'    => 'nullable|string',
            'variants'          => 'nullable|array',
            'variants.*.name'   => 'required_with:variants|string',
            'variants.*.price'  => 'nullable|numeric',
            'variants.*.quantity' => 'nullable|integer',
            'variants.*.sku'    => 'nullable|string',
            'variants.*.options' => 'nullable|array',
        ]);
    }

    private function generateSlug(string $name, string $storeId): string
    {
        $base  = Str::slug($name);
        $slug  = $base;
        $count = 1;

        while (Product::where('store_id', $storeId)->where('slug', $slug)->exists()) {
            $slug = "{$base}-{$count}";
            $count++;
        }

        return $slug;
    }
}
