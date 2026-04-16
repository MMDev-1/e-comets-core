<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Store extends Model
{
    use HasFactory;

    protected $keyType = 'string';
    public $incrementing = false;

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
        'subdomain',
        'custom_domain',
        'domain_verified',
        'redirect_to_custom_domain',
        'settings',
    ];

    protected $casts = [
        'is_active'                   => 'boolean',
        'domain_verified'             => 'boolean',
        'redirect_to_custom_domain'   => 'boolean',
        'trial_ends_at'               => 'datetime',
        'settings'                    => 'array',
    ];

    // Relationships
    public function owner()
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    public function domain()
    {
        return $this->hasOne(StoreDomain::class);
    }

    public function staffAccess()
    {
        return $this->hasMany(UserStoreAccess::class);
    }

    public function subscriptionInvoices()
    {
        return $this->hasMany(SubscriptionInvoice::class);
    }

    public function categories()
    {
        return $this->hasMany(Category::class);
    }

    public function products()
    {
        return $this->hasMany(Product::class);
    }

    public function orders()
    {
        return $this->hasMany(Order::class);
    }

    public function customers()
    {
        return $this->hasMany(Customer::class);
    }

    public function discountCodes()
    {
        return $this->hasMany(DiscountCode::class);
    }

    public function shippingMethods()
    {
        return $this->hasMany(ShippingMethod::class);
    }

    public function paymentMethods()
    {
        return $this->hasMany(PaymentMethod::class);
    }

    public function newsletterSubscribers()
    {
        return $this->hasMany(NewsletterSubscriber::class);
    }

    public function promoBanners()
    {
        return $this->hasMany(PromoBanner::class);
    }

    public function cmsPages()
    {
        return $this->hasMany(CmsPage::class);
    }

    public function supportMessages()
    {
        return $this->hasMany(SupportMessage::class);
    }

    public function aiUsage()
    {
        return $this->hasMany(AiUsage::class);
    }

    public function themeVersions()
    {
        return $this->hasMany(ThemeVersion::class);
    }

    public function catalogPriceRules()
    {
        return $this->hasMany(CatalogPriceRule::class);
    }

    public function activityLog()
    {
        return $this->hasMany(ActivityLog::class);
    }

    public function abandonedCarts()
    {
        return $this->hasMany(AbandonedCart::class);
    }

    public function importHistory()
    {
        return $this->hasMany(ImportHistory::class);
    }

    // Helpers
    public function isOnTrial(): bool
    {
        return $this->subscription_status === 'trial'
            && $this->trial_ends_at
            && $this->trial_ends_at->isFuture();
    }

    public function isActive(): bool
    {
        return $this->is_active && in_array($this->subscription_status, ['trial', 'active']);
    }

    public function getCurrentAiUsage(): ?AiUsage
    {
        return $this->aiUsage()->where('month_year', now()->format('Y-m'))->first();
    }
}
