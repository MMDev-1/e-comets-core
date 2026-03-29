<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CustomerOrderController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $user = $request->user();

        $query = Order::query()
            ->with(['items', 'store'])
            ->whereHas('customer', fn ($q) => $q->where('user_id', $user->id))
            ->orderByDesc('created_at');

        if ($request->filled('store_id')) {
            $query->where('store_id', $request->string('store_id'));
        }

        return OrderResource::collection(
            $query->paginate($request->integer('per_page', 24))
        );
    }
}
