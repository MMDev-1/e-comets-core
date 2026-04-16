<?php

namespace App\Http\Controllers\Storefront;

use App\Http\Controllers\Controller;
use App\Models\Store;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class StorefrontController extends Controller
{
    /** Resolve store by slug or custom domain */
    protected function resolveStore(string $storeSlug): Store
    {
        $store = Store::where('slug', $storeSlug)
            ->orWhere('subdomain', $storeSlug)
            ->orWhere('custom_domain', $storeSlug)
            ->where('is_active', true)
            ->firstOrFail();

        return $store;
    }

    /** GET /api/storefront/{storeSlug} - Store home data */
    public function home(string $storeSlug): JsonResponse
    {
        $store = $this->resolveStore($storeSlug);

        $featured = $store->products()
            ->where('is_active', true)
            ->where('is_featured', true)
            ->with('variants')
            ->limit(8)
            ->get();

        $categories = $store->categories()
            ->where('is_active', true)
            ->whereNull('parent_id')
            ->orderBy('sort_order')
            ->with('children')
            ->get();

        $banners = $store->promoBanners()
            ->where('is_active', true)
            ->where(fn($q) =>
                $q->whereNull('ends_at')->orWhere('ends_at', '>', now())
            )
            ->orderBy('sort_order')
            ->get();

        $pages = $store->cmsPages()
            ->where('is_published', true)
            ->orderBy('sort_order')
            ->get(['id', 'title', 'slug', 'show_in_footer', 'footer_section']);

        return response()->json(compact('store', 'featured', 'categories', 'banners', 'pages'));
    }

    /** GET /api/storefront/{storeSlug}/products */
    public function products(Request $request, string $storeSlug): JsonResponse
    {
        $store = $this->resolveStore($storeSlug);

        $query = $store->products()->where('is_active', true)->with(['variants', 'primaryCategory', 'labels']);

        if ($request->filled('category')) {
            $query->where('category_id', $request->query('category'))
                  ->orWhereHas('categories', fn($q) => $q->where('id', $request->query('category')));
        }
        if ($request->filled('search')) {
            $q = $request->query('search');
            $query->where(fn($q2) => $q2->where('name', 'like', "%{$q}%")->orWhere('description', 'like', "%{$q}%"));
        }
        if ($request->filled('min_price')) {
            $query->where('price', '>=', $request->query('min_price'));
        }
        if ($request->filled('max_price')) {
            $query->where('price', '<=', $request->query('max_price'));
        }
        if ($request->filled('is_featured')) {
            $query->where('is_featured', true);
        }

        $sortBy = match ($request->query('sort')) {
            'price_asc'    => ['price', 'asc'],
            'price_desc'   => ['price', 'desc'],
            'name_asc'     => ['name', 'asc'],
            'newest'       => ['created_at', 'desc'],
            default        => ['created_at', 'desc'],
        };

        $query->orderBy($sortBy[0], $sortBy[1]);
        $perPage = min((int) $request->query('per_page', 20), 100);

        return response()->json($query->paginate($perPage));
    }

    /** GET /api/storefront/{storeSlug}/products/{slug} */
    public function product(string $storeSlug, string $productSlug): JsonResponse
    {
        $store   = $this->resolveStore($storeSlug);
        $product = $store->products()
            ->where('is_active', true)
            ->where('slug', $productSlug)
            ->with(['variants', 'categories', 'labels', 'relatedProducts' => fn($q) => $q->where('is_active', true)->limit(6)])
            ->firstOrFail();

        return response()->json($product);
    }

    /** GET /api/storefront/{storeSlug}/categories */
    public function categories(string $storeSlug): JsonResponse
    {
        $store = $this->resolveStore($storeSlug);
        $cats  = $store->categories()->where('is_active', true)->whereNull('parent_id')->with('children')->orderBy('sort_order')->get();
        return response()->json($cats);
    }

    /** GET /api/storefront/{storeSlug}/pages/{slug} */
    public function page(string $storeSlug, string $pageSlug): JsonResponse
    {
        $store = $this->resolveStore($storeSlug);
        $page  = $store->cmsPages()->where('slug', $pageSlug)->where('is_published', true)->firstOrFail();
        return response()->json($page);
    }

    /** GET /api/storefront/{storeSlug}/shipping-methods */
    public function shippingMethods(string $storeSlug): JsonResponse
    {
        $store   = $this->resolveStore($storeSlug);
        $methods = $store->shippingMethods()->where('is_active', true)->orderBy('sort_order')->get();
        return response()->json($methods);
    }

    /** GET /api/storefront/{storeSlug}/payment-methods */
    public function paymentMethods(string $storeSlug): JsonResponse
    {
        $store   = $this->resolveStore($storeSlug);
        $methods = $store->paymentMethods()->where('is_active', true)->orderBy('sort_order')->get();
        return response()->json($methods);
    }

    /** POST /api/storefront/{storeSlug}/newsletter/subscribe */
    public function subscribe(Request $request, string $storeSlug): JsonResponse
    {
        $store     = $this->resolveStore($storeSlug);
        $validated = $request->validate(['email' => 'required|email']);

        $store->newsletterSubscribers()->updateOrCreate(
            ['email' => $validated['email']],
            ['is_active' => true, 'subscribed_at' => now(), 'unsubscribed_at' => null]
        );

        return response()->json(['message' => 'Subscribed successfully.']);
    }

    /** POST /api/storefront/{storeSlug}/contact */
    public function contact(Request $request, string $storeSlug): JsonResponse
    {
        $store = $this->resolveStore($storeSlug);

        $validated = $request->validate([
            'name'    => 'required|string|max:255',
            'email'   => 'required|email',
            'subject' => 'nullable|string',
            'message' => 'required|string',
        ]);

        // Dispatch email job
        \App\Jobs\SendContactEmail::dispatch($store, $validated);

        return response()->json(['message' => 'Message sent successfully.']);
    }

    /** POST /api/storefront/{storeSlug}/support/message */
    public function supportMessage(Request $request, string $storeSlug): JsonResponse
    {
        $store     = $this->resolveStore($storeSlug);
        $validated = $request->validate(['message' => 'required|string', 'customer_email' => 'nullable|email']);

        // AI auto-reply
        $aiReply = null;
        if (app()->bound(\App\Services\AIService::class)) {
            try {
                $aiReply = app(\App\Services\AIService::class)->chatReply($store->id, $validated['message']);
            } catch (\Throwable) {}
        }

        return response()->json([
            'message'  => 'Message received.',
            'ai_reply' => $aiReply,
        ]);
    }
}
