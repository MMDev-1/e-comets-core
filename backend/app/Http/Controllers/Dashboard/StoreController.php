<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\Store;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;

class StoreController extends Controller
{
    /** GET /api/dashboard/store */
    public function show(Request $request): JsonResponse
    {
        $store = $request->user()->stores()->with('domain')->first();
        return response()->json($store);
    }

    /** PUT /api/dashboard/store */
    public function update(Request $request): JsonResponse
    {
        $store = $request->user()->stores()->firstOrFail();

        $validated = $request->validate([
            'name'                       => 'sometimes|string|max:255',
            'description'                => 'nullable|string',
            'theme'                      => 'sometimes|in:cosmetics,electronics,fashion,food,home,health,toys',
            'logo_url'                   => 'nullable|string',
            'banner_url'                 => 'nullable|string',
            'primary_color'              => 'nullable|string|max:20',
            'settings'                   => 'nullable|array',
            'redirect_to_custom_domain'  => 'nullable|boolean',
        ]);

        // Regenerate slug if name changes
        if (isset($validated['name']) && $validated['name'] !== $store->name) {
            $base  = Str::slug($validated['name']);
            $slug  = $base;
            $count = 1;
            while (Store::where('slug', $slug)->where('id', '!=', $store->id)->exists()) {
                $slug = "{$base}-{$count}";
                $count++;
            }
            $validated['slug'] = $slug;
        }

        $store->update($validated);

        return response()->json($store->fresh());
    }

    /** POST /api/dashboard/store/theme */
    public function updateTheme(Request $request): JsonResponse
    {
        $store = $request->user()->stores()->firstOrFail();

        $validated = $request->validate([
            'theme'         => 'required|in:cosmetics,electronics,fashion,food,home,health,toys',
            'primary_color' => 'nullable|string|max:20',
            'settings'      => 'nullable|array',
        ]);

        $store->update($validated);

        return response()->json(['message' => 'Theme updated.', 'store' => $store->fresh()]);
    }
}
