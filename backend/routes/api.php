<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Dashboard\StoreController;
use App\Http\Controllers\Dashboard\ProductController;
use App\Http\Controllers\Dashboard\OrderController;
use App\Http\Controllers\Dashboard\CustomerController;
use App\Http\Controllers\Dashboard\CategoryController;
use App\Http\Controllers\Dashboard\AnalyticsController;
use App\Http\Controllers\Dashboard\InventoryController;
use App\Http\Controllers\Dashboard\MediaController;
use App\Http\Controllers\Dashboard\DiscountController;
use App\Http\Controllers\Dashboard\ShippingController;
use App\Http\Controllers\Dashboard\PaymentMethodController;
use App\Http\Controllers\Dashboard\NewsletterController;
use App\Http\Controllers\Dashboard\CMSController;
use App\Http\Controllers\Dashboard\DomainController;
use App\Http\Controllers\Dashboard\SupportChatController;
use App\Http\Controllers\Dashboard\AIController;
use App\Http\Controllers\Dashboard\PromoBannerController;
use App\Http\Controllers\Dashboard\StaffController;
use App\Http\Controllers\Dashboard\ActivityLogController;
use App\Http\Controllers\Dashboard\SubscriptionController;
use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Admin\AdminSupportController;
use App\Http\Controllers\Storefront\StorefrontController;
use App\Http\Controllers\Storefront\CheckoutController;

// ─────────────────────────────────────────────
// Health check
// ─────────────────────────────────────────────
Route::get('/health', fn() => response()->json(['status' => 'ok', 'service' => 'e-comets-api', 'version' => '1.0.0']));

// ─────────────────────────────────────────────
// Authentication (public)
// ─────────────────────────────────────────────
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login',    [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me',         [AuthController::class, 'me']);
        Route::post('/logout',    [AuthController::class, 'logout']);
        Route::put('/profile',    [AuthController::class, 'updateProfile']);
    });
});

// ─────────────────────────────────────────────
// Merchant Dashboard
// ─────────────────────────────────────────────
Route::prefix('dashboard')
    ->middleware(['auth:sanctum', 'role:merchant,admin'])
    ->group(function () {

        // Store
        Route::get('/store',            [StoreController::class, 'show']);
        Route::put('/store',            [StoreController::class, 'update']);
        Route::post('/store/theme',     [StoreController::class, 'updateTheme']);

        // Products
        Route::get('/products',         [ProductController::class, 'index']);
        Route::post('/products',        [ProductController::class, 'store']);
        Route::get('/products/{id}',    [ProductController::class, 'show']);
        Route::put('/products/{id}',    [ProductController::class, 'update']);
        Route::delete('/products/{id}', [ProductController::class, 'destroy']);
        Route::post('/products/import', [ProductController::class, 'import']);

        // Categories
        Route::get('/categories',           [CategoryController::class, 'index']);
        Route::post('/categories',          [CategoryController::class, 'store']);
        Route::put('/categories/{id}',      [CategoryController::class, 'update']);
        Route::delete('/categories/{id}',   [CategoryController::class, 'destroy']);

        // Orders
        Route::get('/orders',               [OrderController::class, 'index']);
        Route::get('/orders/{id}',          [OrderController::class, 'show']);
        Route::put('/orders/{id}',          [OrderController::class, 'update']);
        Route::get('/orders/{id}/invoice',  [OrderController::class, 'invoice']);

        // Customers
        Route::get('/customers',            [CustomerController::class, 'index']);
        Route::get('/customers/{id}',       [CustomerController::class, 'show']);
        Route::put('/customers/{id}',       [CustomerController::class, 'update']);
        Route::delete('/customers/{id}',    [CustomerController::class, 'destroy']);

        // Analytics
        Route::get('/analytics',            [AnalyticsController::class, 'index']);

        // Inventory
        Route::get('/inventory',                     [InventoryController::class, 'index']);
        Route::put('/inventory/{productId}',         [InventoryController::class, 'update']);
        Route::get('/inventory/movements',           [InventoryController::class, 'movements']);

        // Media
        Route::post('/media/upload',    [MediaController::class, 'upload']);
        Route::delete('/media',         [MediaController::class, 'destroy']);

        // Discounts
        Route::get('/discounts',            [DiscountController::class, 'index']);
        Route::post('/discounts',           [DiscountController::class, 'create']);
        Route::put('/discounts/{id}',       [DiscountController::class, 'update']);
        Route::delete('/discounts/{id}',    [DiscountController::class, 'destroy']);

        // Shipping methods
        Route::get('/shipping-methods',             [ShippingController::class, 'index']);
        Route::post('/shipping-methods',            [ShippingController::class, 'create']);
        Route::put('/shipping-methods/{id}',        [ShippingController::class, 'update']);
        Route::delete('/shipping-methods/{id}',     [ShippingController::class, 'destroy']);

        // Payment methods
        Route::get('/payment-methods',              [PaymentMethodController::class, 'index']);
        Route::post('/payment-methods',             [PaymentMethodController::class, 'create']);
        Route::put('/payment-methods/{id}',         [PaymentMethodController::class, 'update']);
        Route::delete('/payment-methods/{id}',      [PaymentMethodController::class, 'destroy']);

        // Newsletter
        Route::get('/newsletter',               [NewsletterController::class, 'index']);
        Route::post('/newsletter/broadcast',    [NewsletterController::class, 'broadcast']);
        Route::delete('/newsletter/{id}',       [NewsletterController::class, 'destroy']);

        // CMS Pages
        Route::get('/cms-pages',            [CMSController::class, 'index']);
        Route::post('/cms-pages',           [CMSController::class, 'create']);
        Route::put('/cms-pages/{id}',       [CMSController::class, 'update']);
        Route::delete('/cms-pages/{id}',    [CMSController::class, 'destroy']);

        // Promo banners
        Route::get('/banners',              [PromoBannerController::class, 'index']);
        Route::post('/banners',             [PromoBannerController::class, 'create']);
        Route::put('/banners/{id}',         [PromoBannerController::class, 'update']);
        Route::delete('/banners/{id}',      [PromoBannerController::class, 'destroy']);

        // Domain
        Route::get('/domain',           [DomainController::class, 'show']);
        Route::post('/domain/connect',  [DomainController::class, 'connect']);
        Route::post('/domain/verify',   [DomainController::class, 'verify']);
        Route::delete('/domain',        [DomainController::class, 'destroy']);

        // Support chat
        Route::get('/support',                          [SupportChatController::class, 'index']);
        Route::post('/support',                         [SupportChatController::class, 'send']);
        Route::put('/support/{storeId}/read',           [SupportChatController::class, 'markRead']);

        // AI (plan-gated for AI features)
        Route::prefix('ai')->group(function () {
            Route::post('/generate-content',        [AIController::class, 'generateContent']);
            Route::post('/generate-product',        [AIController::class, 'generateProductContent']);
            Route::post('/generate-homepage',       [AIController::class, 'generateHomepage']);
            Route::post('/recommend',               [AIController::class, 'recommend']);
            Route::get('/usage',                    [AIController::class, 'getUsage']);
        });

        // Staff
        Route::get('/staff',            [StaffController::class, 'index']);
        Route::post('/staff',           [StaffController::class, 'invite']);
        Route::delete('/staff/{id}',    [StaffController::class, 'destroy']);

        // Activity log
        Route::get('/activity-log',     [ActivityLogController::class, 'index']);

        // Subscription
        Route::get('/subscription',                     [SubscriptionController::class, 'show']);
        Route::post('/subscription/submit-payment',     [SubscriptionController::class, 'submitPayment']);
    });

// ─────────────────────────────────────────────
// Admin Panel
// ─────────────────────────────────────────────
Route::prefix('admin')
    ->middleware(['auth:sanctum', 'role:admin'])
    ->group(function () {
        // Users
        Route::get('/users',                [AdminController::class, 'getUsers']);
        Route::delete('/users/{id}',        [AdminController::class, 'deleteUser']);

        // Merchants
        Route::get('/merchants',            [AdminController::class, 'getMerchants']);

        // Stores
        Route::get('/stores',               [AdminController::class, 'getStores']);
        Route::put('/stores/{id}',          [AdminController::class, 'updateStore']);
        Route::delete('/stores/{id}',       [AdminController::class, 'deleteStore']);

        // Analytics
        Route::get('/analytics',            [AdminController::class, 'getAnalytics']);

        // Notifications
        Route::get('/notifications',            [AdminController::class, 'getNotifications']);
        Route::put('/notifications/{id}/read',  [AdminController::class, 'markNotificationRead']);

        // Broadcast
        Route::post('/broadcast',           [AdminController::class, 'sendBroadcast']);

        // AI Usage monitoring
        Route::get('/ai-usage',             [AdminController::class, 'getAiUsage']);

        // Invoices
        Route::get('/invoices',             [AdminController::class, 'getInvoices']);
        Route::put('/invoices/{id}',        [AdminController::class, 'updateInvoice']);

        // Admin invite
        Route::post('/invite',              [\App\Http\Controllers\Auth\AuthController::class, 'inviteAdmin']);

        // Support chat
        Route::get('/support',              [AdminSupportController::class, 'index']);
        Route::get('/support/{storeId}',    [AdminSupportController::class, 'messages']);
        Route::post('/support/{storeId}/reply', [AdminSupportController::class, 'reply']);
    });

// ─────────────────────────────────────────────
// Storefront (public, rate-limited)
// ─────────────────────────────────────────────
Route::prefix('storefront/{storeSlug}')
    ->middleware('throttle:120,1')
    ->group(function () {
        Route::get('/',                     [StorefrontController::class, 'home']);
        Route::get('/products',             [StorefrontController::class, 'products']);
        Route::get('/products/{slug}',      [StorefrontController::class, 'product']);
        Route::get('/categories',           [StorefrontController::class, 'categories']);
        Route::get('/pages/{slug}',         [StorefrontController::class, 'page']);
        Route::get('/shipping-methods',     [StorefrontController::class, 'shippingMethods']);
        Route::get('/payment-methods',      [StorefrontController::class, 'paymentMethods']);
        Route::post('/newsletter/subscribe',[StorefrontController::class, 'subscribe']);
        Route::post('/contact',             [StorefrontController::class, 'contact']);
        Route::post('/support/message',     [StorefrontController::class, 'supportMessage']);

        // Checkout
        Route::post('/checkout/calculate',  [CheckoutController::class, 'calculate']);
        Route::post('/checkout/create',     [CheckoutController::class, 'create'])->middleware('throttle:10,1');
        Route::get('/orders/{orderNumber}/track', [CheckoutController::class, 'track']);
    });
