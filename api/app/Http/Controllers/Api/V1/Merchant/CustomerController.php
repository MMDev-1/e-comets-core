<?php

namespace App\Http\Controllers\Api\V1\Merchant;

use App\Http\Controllers\Concerns\AssertMerchantStoreScope;
use App\Http\Controllers\Controller;
use App\Http\Resources\CustomerResource;
use App\Models\Customer;
use App\Models\Store;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CustomerController extends Controller
{
    use AssertMerchantStoreScope;

    public function index(Request $request, Store $store): AnonymousResourceCollection
    {
        $this->authorize('view', $store);

        $customers = Customer::query()
            ->where('store_id', $store->id)
            ->orderByDesc('created_at')
            ->paginate($request->integer('per_page', 24));

        return CustomerResource::collection($customers);
    }

    public function show(Request $request, Store $store, Customer $customer): CustomerResource
    {
        $this->assertCustomerBelongsToStore($store, $customer);
        $this->authorize('view', $customer);

        return CustomerResource::make($customer);
    }
}
