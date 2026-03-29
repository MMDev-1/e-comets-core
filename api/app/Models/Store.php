<?php

namespace App\Models;

use App\Enums\StoreTheme;
use App\Enums\SubscriptionPlan;
use App\Enums\SubscriptionStatus;
use App\Models\Concerns\EcometsModel;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Store extends EcometsModel
{
    protected $fillable = [
        'owner_id',
        'name',
        'slug',
        'description',
        'theme',
        'logo_url',
        'banner_url',
        'primary_color',
        'is_active',
        'subscription_status',
        'subscription_plan',
        'trial_ends_at',
        'stripe_account_id',
        'stripe_subscription_id',
        'settings',
        'subdomain',
        'custom_domain',
        'domain_verified',
        'redirect_to_custom_domain',
        'abandoned_cart_enabled',
        'abandoned_cart_delay_hours',
        'abandoned_cart_max_reminders',
        'abandoned_cart_email_subject',
        'abandoned_cart_email_content',
        'shopify_shop_domain',
        'shopify_access_token',
    ];

    protected function casts(): array
    {
        return [
            'theme' => StoreTheme::class,
            'subscription_status' => SubscriptionStatus::class,
            'subscription_plan' => SubscriptionPlan::class,
            'is_active' => 'boolean',
            'domain_verified' => 'boolean',
            'redirect_to_custom_domain' => 'boolean',
            'abandoned_cart_enabled' => 'boolean',
            'settings' => 'array',
            'trial_ends_at' => 'datetime',
            'shopify_access_token' => 'encrypted',
        ];
    }

    public function hasShopifyIntegration(): bool
    {
        return filled($this->shopify_shop_domain) && filled($this->shopify_access_token);
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    public function domain(): HasOne
    {
        return $this->hasOne(StoreDomain::class, 'store_id');
    }

    public function staffAccess(): HasMany
    {
        return $this->hasMany(UserStoreAccess::class, 'store_id');
    }

    public function categories(): HasMany
    {
        return $this->hasMany(Category::class, 'store_id');
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class, 'store_id');
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class, 'store_id');
    }

    public function customers(): HasMany
    {
        return $this->hasMany(Customer::class, 'store_id');
    }

    public function discounts(): HasMany
    {
        return $this->hasMany(DiscountCode::class, 'store_id');
    }

    public function shippingMethods(): HasMany
    {
        return $this->hasMany(ShippingMethod::class, 'store_id');
    }

    public function cmsPages(): HasMany
    {
        return $this->hasMany(CmsPage::class, 'store_id');
    }

    public function webhooks(): HasMany
    {
        return $this->hasMany(StoreWebhook::class, 'store_id');
    }
}
