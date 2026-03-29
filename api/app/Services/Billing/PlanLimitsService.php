<?php

namespace App\Services\Billing;

use App\Enums\SubscriptionPlan;

/**
 * Port of Supabase public.get_plan_limits — single source for entitlements.
 */
final class PlanLimitsService
{
    /**
     * @return array{
     *   max_stores: int,
     *   max_products: int,
     *   all_themes: bool,
     *   ai_features: bool,
     *   custom_domain: bool,
     *   white_label: bool,
     *   api_access: bool,
     *   page_builder_max_sections: int
     * }
     */
    public function forPlan(?SubscriptionPlan $plan): array
    {
        $plan ??= SubscriptionPlan::Starter;

        return match ($plan) {
            SubscriptionPlan::Starter => [
                'max_stores' => 1,
                'max_products' => 100,
                'all_themes' => false,
                'ai_features' => false,
                'custom_domain' => false,
                'white_label' => false,
                'api_access' => false,
                'page_builder_max_sections' => 10,
            ],
            SubscriptionPlan::Grow => [
                'max_stores' => 3,
                'max_products' => -1,
                'all_themes' => true,
                'ai_features' => true,
                'custom_domain' => true,
                'white_label' => false,
                'api_access' => false,
                'page_builder_max_sections' => 25,
            ],
            SubscriptionPlan::Business => [
                'max_stores' => 10,
                'max_products' => -1,
                'all_themes' => true,
                'ai_features' => true,
                'custom_domain' => true,
                'white_label' => true,
                'api_access' => true,
                'page_builder_max_sections' => 50,
            ],
            SubscriptionPlan::Enterprise => [
                'max_stores' => -1,
                'max_products' => -1,
                'all_themes' => true,
                'ai_features' => true,
                'custom_domain' => true,
                'white_label' => true,
                'api_access' => true,
                'page_builder_max_sections' => -1,
            ],
        };
    }
}
