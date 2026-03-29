<?php

namespace App\Providers;

use App\Models\User;
use App\Observers\UserObserver;
use App\Services\Billing\PlanLimitsService;
use App\Services\Checkout\CheckoutCalculationService;
use App\Services\Checkout\DiscountCodeValidationService;
use App\Services\Tenancy\TenantAccessService;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(TenantAccessService::class);
        $this->app->singleton(PlanLimitsService::class);
        $this->app->singleton(DiscountCodeValidationService::class);
        $this->app->singleton(CheckoutCalculationService::class);
    }

    public function boot(): void
    {
        User::observe(UserObserver::class);
    }
}
