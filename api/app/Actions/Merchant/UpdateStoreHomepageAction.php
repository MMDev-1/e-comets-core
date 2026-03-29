<?php

namespace App\Actions\Merchant;

use App\Models\Store;
use App\Services\Billing\PlanLimitsService;
use Illuminate\Validation\ValidationException;

final class UpdateStoreHomepageAction
{
    public function __construct(
        private readonly PlanLimitsService $planLimits,
    ) {}

    /**
     * @param  list<array<string, mixed>>  $sections
     */
    public function execute(Store $store, array $sections): Store
    {
        $limits = $this->planLimits->forPlan($store->subscription_plan);
        $max = $limits['page_builder_max_sections'];
        if ($max !== -1 && count($sections) > $max) {
            throw ValidationException::withMessages([
                'sections' => ["Too many sections for your plan (max {$max})."],
            ]);
        }

        $settings = $store->settings ?? [];
        $settings['homepage_sections'] = $sections;
        $store->settings = $settings;
        $store->save();

        return $store->fresh();
    }
}
