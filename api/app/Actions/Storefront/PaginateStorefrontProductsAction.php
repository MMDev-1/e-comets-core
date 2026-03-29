<?php

namespace App\Actions\Storefront;

use App\Models\Product;
use App\Models\Store;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\Request;

final class PaginateStorefrontProductsAction
{
    public function execute(Store $store, Request $request): LengthAwarePaginator
    {
        $query = Product::query()
            ->where('store_id', $store->id)
            ->where('is_active', true)
            ->with(['variants', 'category']);

        if ($request->filled('category_id')) {
            $query->where(function ($q) use ($request) {
                $q->where('category_id', $request->string('category_id'))
                    ->orWhereHas('extraCategories', fn ($c) => $c->where('categories.id', $request->string('category_id')));
            });
        }

        return $query
            ->orderByDesc('is_featured')
            ->orderBy('name')
            ->paginate($request->integer('per_page', 24));
    }
}
