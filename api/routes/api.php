<?php

use App\Http\Controllers\Api\V1\Admin\AdminActivityController;
use App\Http\Controllers\Api\V1\Admin\AdminAnalyticsController;
use App\Http\Controllers\Api\V1\Admin\AdminCommunicationsController;
use App\Http\Controllers\Api\V1\Admin\AdminDemoController;
use App\Http\Controllers\Api\V1\Admin\AdminImpersonationController;
use App\Http\Controllers\Api\V1\Admin\AdminOverviewController;
use App\Http\Controllers\Api\V1\Admin\AdminPlatformOrderController;
use App\Http\Controllers\Api\V1\Admin\AdminPlatformSettingsController;
use App\Http\Controllers\Api\V1\Admin\AdminStoreController;
use App\Http\Controllers\Api\V1\Admin\AdminSubscriptionInvoiceController;
use App\Http\Controllers\Api\V1\Admin\AdminSupportTicketController;
use App\Http\Controllers\Api\V1\Admin\AdminUserController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\Checkout\CalculateCheckoutController;
use App\Http\Controllers\Api\V1\Checkout\CreateOrderPaymentIntentController;
use App\Http\Controllers\Api\V1\Checkout\DiscountCodeController;
use App\Http\Controllers\Api\V1\Checkout\PlaceOrderController;
use App\Http\Controllers\Api\V1\CustomerOrderController;
use App\Http\Controllers\Api\V1\Merchant\CategoryController;
use App\Http\Controllers\Api\V1\Merchant\CmsPageController;
use App\Http\Controllers\Api\V1\Merchant\CustomerController;
use App\Http\Controllers\Api\V1\Merchant\MerchantDiscountCodeController;
use App\Http\Controllers\Api\V1\Merchant\OrderController;
use App\Http\Controllers\Api\V1\Merchant\ProductController;
use App\Http\Controllers\Api\V1\Merchant\ProductVariantController;
use App\Http\Controllers\Api\V1\Merchant\ShippingMethodController;
use App\Http\Controllers\Api\V1\Merchant\StoreAiController;
use App\Http\Controllers\Api\V1\Merchant\StoreController;
use App\Http\Controllers\Api\V1\Merchant\StoreDomainController;
use App\Http\Controllers\Api\V1\Merchant\StoreHomepageController;
use App\Http\Controllers\Api\V1\Merchant\StoreShopifyController;
use App\Http\Controllers\Api\V1\Merchant\StoreMediaController;
use App\Http\Controllers\Api\V1\Merchant\StoreWebhookController;
use App\Http\Controllers\Api\V1\Storefront\OrderLookupController;
use App\Http\Controllers\Api\V1\Storefront\PublicStoreController;
use App\Http\Controllers\Api\V1\Storefront\RecordAbandonedCartController;
use App\Http\Controllers\Api\V1\Webhooks\StripeWebhookController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    Route::get('/health', fn () => response()->json([
        'ok' => true,
        'app' => config('app.name'),
    ]));

    Route::post('/auth/register', [AuthController::class, 'register']);
    Route::post('/auth/login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::get('/auth/user', [AuthController::class, 'user']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/customer/orders', [CustomerOrderController::class, 'index']);

        Route::prefix('merchant')->group(function (): void {
            Route::get('stores', [StoreController::class, 'index']);
            Route::post('stores', [StoreController::class, 'store']);
            Route::get('stores/{store}', [StoreController::class, 'show']);
            Route::patch('stores/{store}', [StoreController::class, 'update']);
            Route::delete('stores/{store}', [StoreController::class, 'destroy']);

            Route::get('stores/{store}/domain', [StoreDomainController::class, 'show']);
            Route::post('stores/{store}/domain', [StoreDomainController::class, 'store']);
            Route::post('stores/{store}/domain/verify-dns', [StoreDomainController::class, 'verifyDns']);
            Route::post('stores/{store}/domain/refresh-cloudflare', [StoreDomainController::class, 'refreshCloudflare']);
            Route::delete('stores/{store}/domain', [StoreDomainController::class, 'destroy']);

            Route::get('stores/{store}/shopify/integration', [StoreShopifyController::class, 'showIntegration']);
            Route::post('stores/{store}/shopify/verify', [StoreShopifyController::class, 'verify']);
            Route::put('stores/{store}/shopify/integration', [StoreShopifyController::class, 'updateIntegration']);
            Route::delete('stores/{store}/shopify/integration', [StoreShopifyController::class, 'destroyIntegration']);
            Route::post('stores/{store}/shopify/sync', [StoreShopifyController::class, 'sync']);
            Route::get('stores/{store}/shopify/imports', [StoreShopifyController::class, 'importIndex']);
            Route::get('stores/{store}/shopify/imports/{import_history}', [StoreShopifyController::class, 'importShow']);

            Route::post('stores/{store}/ai/product-content', [StoreAiController::class, 'generateProductContent']);

            Route::get('stores/{store}/homepage', [StoreHomepageController::class, 'show']);
            Route::put('stores/{store}/homepage', [StoreHomepageController::class, 'update']);

            Route::post('stores/{store}/upload', [StoreMediaController::class, 'store']);

            Route::apiResource('stores.products', ProductController::class)->scoped();
            Route::apiResource('stores.categories', CategoryController::class)->scoped();
            Route::apiResource('stores.products.variants', ProductVariantController::class)->scoped();

            Route::apiResource('stores.customers', CustomerController::class)->only(['index', 'show'])->scoped();
            Route::apiResource('stores.discounts', MerchantDiscountCodeController::class)->scoped();
            Route::apiResource('stores.shipping-methods', ShippingMethodController::class)->scoped();
            Route::apiResource('stores.cms-pages', CmsPageController::class)->scoped();
            Route::apiResource('stores.webhooks', StoreWebhookController::class)->scoped();

            Route::get('stores/{store}/orders', [OrderController::class, 'index']);
            Route::post('stores/{store}/orders', [OrderController::class, 'store']);
            Route::get('stores/{store}/orders/{order}', [OrderController::class, 'show']);
            Route::patch('stores/{store}/orders/{order}', [OrderController::class, 'update']);
        });
    });

    Route::prefix('storefront')->group(function (): void {
        Route::get('resolve-domain', [PublicStoreController::class, 'resolveDomain']);
        Route::get('stores/{slug}', [PublicStoreController::class, 'show']);
        Route::get('stores/{slug}/categories', [PublicStoreController::class, 'categories']);
        Route::get('stores/{slug}/products', [PublicStoreController::class, 'products']);
        Route::get('stores/{slug}/products/{productSlug}', [PublicStoreController::class, 'product']);
        Route::get('stores/{slug}/pages', [PublicStoreController::class, 'cmsPages']);
        Route::get('stores/{slug}/pages/{pageSlug}', [PublicStoreController::class, 'cmsPage']);
        Route::get('stores/{slug}/orders/{orderId}', [PublicStoreController::class, 'order']);

        Route::post('stores/{store}/discounts/validate', [DiscountCodeController::class, 'validateCode']);
        Route::post('stores/{store}/checkout/calculate', CalculateCheckoutController::class);
        Route::post('stores/{store}/checkout/orders', PlaceOrderController::class)
            ->middleware('optional.sanctum');
        Route::post('stores/{store}/checkout/orders/{order}/payment-intent', CreateOrderPaymentIntentController::class);
        Route::get('stores/{store}/orders/by-email', [OrderLookupController::class, 'byEmail']);
        Route::get('stores/{store}/orders/track/{orderNumber}', [OrderLookupController::class, 'track']);
        Route::post('stores/{store}/abandoned-carts', RecordAbandonedCartController::class);
    });

    Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function (): void {
        Route::get('/overview', [AdminOverviewController::class, 'show']);
        Route::get('/stores', [AdminStoreController::class, 'index']);
        Route::get('/stores/{store}', [AdminStoreController::class, 'show']);
        Route::patch('/stores/{store}', [AdminStoreController::class, 'update']);
        Route::get('/users', [AdminUserController::class, 'index']);
        Route::post('/users/{user}/impersonate', [AdminImpersonationController::class, 'store']);
        Route::patch('/users/{user}/roles', [AdminUserController::class, 'updateRoles']);
        Route::get('/users/{user}', [AdminUserController::class, 'show']);
        Route::get('/analytics/summary', [AdminAnalyticsController::class, 'summary']);
        Route::get('/analytics/cohorts', [AdminAnalyticsController::class, 'cohorts']);
        Route::get('/analytics/orders-timeseries', [AdminAnalyticsController::class, 'ordersTimeseries']);
        Route::get('/orders', [AdminPlatformOrderController::class, 'index']);
        Route::get('/orders/{order}', [AdminPlatformOrderController::class, 'show']);
        Route::patch('/orders/{order}', [AdminPlatformOrderController::class, 'update']);
        Route::get('/activity', [AdminActivityController::class, 'index']);
        Route::get('/platform-settings', [AdminPlatformSettingsController::class, 'index']);
        Route::patch('/platform-settings', [AdminPlatformSettingsController::class, 'update']);
        Route::get('/subscription-invoices', [AdminSubscriptionInvoiceController::class, 'index']);
        Route::post('/subscription-invoices', [AdminSubscriptionInvoiceController::class, 'store']);
        Route::get('/subscription-invoices/{subscription_invoice}', [AdminSubscriptionInvoiceController::class, 'show']);
        Route::patch('/subscription-invoices/{subscription_invoice}', [AdminSubscriptionInvoiceController::class, 'update']);
        Route::post('/communications/broadcast', [AdminCommunicationsController::class, 'broadcast']);
        Route::post('/demo/seed', [AdminDemoController::class, 'seed']);
        Route::get('/support-tickets', [AdminSupportTicketController::class, 'index']);
        Route::post('/support-tickets', [AdminSupportTicketController::class, 'store']);
        Route::get('/support-tickets/{platform_support_ticket}', [AdminSupportTicketController::class, 'show']);
        Route::patch('/support-tickets/{platform_support_ticket}', [AdminSupportTicketController::class, 'update']);
        Route::post('/support-tickets/{platform_support_ticket}/replies', [AdminSupportTicketController::class, 'reply']);
    });

    Route::post('/webhooks/stripe', StripeWebhookController::class);
});
