<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use App\Models\Store;

class CheckStoreAccess
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        // Admins bypass store access checks
        if ($user->hasRole('admin')) {
            return $next($request);
        }

        $storeId = $request->route('storeId') ?? $request->input('store_id');

        if ($storeId) {
            $hasAccess = $user->stores()->where('id', $storeId)->exists()
                || $user->storeAccess()->where('store_id', $storeId)->exists();

            if (!$hasAccess) {
                return response()->json(['message' => 'Access denied to this store.'], 403);
            }
        }

        return $next($request);
    }
}
