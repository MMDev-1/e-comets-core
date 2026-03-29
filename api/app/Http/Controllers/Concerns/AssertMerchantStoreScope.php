<?php

namespace App\Http\Controllers\Concerns;

use App\Models\Category;
use App\Models\CmsPage;
use App\Models\Customer;
use App\Models\DiscountCode;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\ShippingMethod;
use App\Models\Store;
use App\Models\StoreWebhook;

trait AssertMerchantStoreScope
{
    protected function assertCategoryBelongsToStore(Store $store, Category $category): void
    {
        if ($category->store_id !== $store->id) {
            abort(404);
        }
    }

    protected function assertProductBelongsToStore(Store $store, Product $product): void
    {
        if ($product->store_id !== $store->id) {
            abort(404);
        }
    }

    protected function assertVariantBelongsToProduct(Product $product, ProductVariant $variant): void
    {
        if ($variant->product_id !== $product->id) {
            abort(404);
        }
    }

    protected function assertOrderBelongsToStore(Store $store, Order $order): void
    {
        if ($order->store_id !== $store->id) {
            abort(404);
        }
    }

    protected function assertCustomerBelongsToStore(Store $store, Customer $customer): void
    {
        if ($customer->store_id !== $store->id) {
            abort(404);
        }
    }

    protected function assertDiscountBelongsToStore(Store $store, DiscountCode $discount): void
    {
        if ($discount->store_id !== $store->id) {
            abort(404);
        }
    }

    protected function assertShippingMethodBelongsToStore(Store $store, ShippingMethod $shippingMethod): void
    {
        if ($shippingMethod->store_id !== $store->id) {
            abort(404);
        }
    }

    protected function assertCmsPageBelongsToStore(Store $store, CmsPage $cmsPage): void
    {
        if ($cmsPage->store_id !== $store->id) {
            abort(404);
        }
    }

    protected function assertStoreWebhookBelongsToStore(Store $store, StoreWebhook $webhook): void
    {
        if ($webhook->store_id !== $store->id) {
            abort(404);
        }
    }
}
