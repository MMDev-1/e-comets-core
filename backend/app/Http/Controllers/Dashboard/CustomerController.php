<?php

namespace App\Http\Controllers\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\Store;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class CustomerController extends Controller
{
    /** GET /api/dashboard/customers */
    public function index(Request $request): JsonResponse
    {
        $store = $this->getStore($request);

        $query = $store->customers()->with(['orders' => fn($q) => $q->select('id', 'customer_id', 'total', 'status', 'created_at')->latest()->limit(3)]);

        if ($request->filled('search')) {
            $q = $request->query('search');
            $query->where(fn($q2) =>
                $q2->where('email', 'like', "%{$q}%")
                   ->orWhere('first_name', 'like', "%{$q}%")
                   ->orWhere('last_name', 'like', "%{$q}%")
                   ->orWhere('phone', 'like', "%{$q}%")
            );
        }

        $sortBy  = $request->query('sort_by', 'created_at');
        $sortDir = $request->query('sort_dir', 'desc');
        $query->orderBy($sortBy, $sortDir);

        $perPage = min((int) $request->query('per_page', 20), 100);

        return response()->json($query->paginate($perPage));
    }

    /** GET /api/dashboard/customers/{id} */
    public function show(Request $request, string $id): JsonResponse
    {
        $store    = $this->getStore($request);
        $customer = $store->customers()
            ->with(['orders', 'addresses', 'activities', 'segments'])
            ->findOrFail($id);

        return response()->json($customer);
    }

    /** PUT /api/dashboard/customers/{id} */
    public function update(Request $request, string $id): JsonResponse
    {
        $store    = $this->getStore($request);
        $customer = $store->customers()->findOrFail($id);

        $validated = $request->validate([
            'first_name'        => 'nullable|string',
            'last_name'         => 'nullable|string',
            'phone'             => 'nullable|string',
            'notes'             => 'nullable|string',
            'tags'              => 'nullable|array',
            'accepts_marketing' => 'nullable|boolean',
        ]);

        $customer->update($validated);

        return response()->json($customer->fresh());
    }

    /** DELETE /api/dashboard/customers/{id} */
    public function destroy(Request $request, string $id): JsonResponse
    {
        $store    = $this->getStore($request);
        $customer = $store->customers()->findOrFail($id);
        $customer->delete();

        return response()->json(['message' => 'Customer deleted.']);
    }

    private function getStore(Request $request): Store
    {
        return $request->user()->stores()->firstOrFail();
    }
}
