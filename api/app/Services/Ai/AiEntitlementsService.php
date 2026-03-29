<?php

namespace App\Services\Ai;

use App\Enums\SubscriptionPlan;
use App\Models\AiUsage;
use App\Models\Store;
use App\Services\Billing\PlanLimitsService;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

/**
 * Per-store request limits (legacy generate-product-content) + platform token cap.
 */
final class AiEntitlementsService
{
    public function __construct(
        private readonly PlanLimitsService $planLimits,
        private readonly PlatformAiSettings $platformAi,
    ) {}

    /**
     * Monthly request cap for the store's plan (-1 = unlimited).
     */
    public function planMonthlyRequestLimit(Store $store): int
    {
        return match ($store->subscription_plan ?? SubscriptionPlan::Starter) {
            SubscriptionPlan::Starter => 0,
            SubscriptionPlan::Grow => 50,
            SubscriptionPlan::Business => 200,
            SubscriptionPlan::Enterprise => -1,
        };
    }

    public function storeRequestsUsedThisMonth(Store $store): int
    {
        $row = AiUsage::query()
            ->where('store_id', $store->id)
            ->where('month_year', now()->format('Y-m'))
            ->first();

        return (int) ($row?->requests_used ?? 0);
    }

    /**
     * @throws HttpExceptionInterface
     */
    public function assertMerchantMayRunAi(Store $store, int $estimatedAdditionalTokens = 2000): void
    {
        if (! $this->platformAi->isAiEnabled()) {
            abort(403, 'AI is disabled for this platform.');
        }

        $limits = $this->planLimits->forPlan($store->subscription_plan);
        if (! $limits['ai_features']) {
            abort(403, 'AI features are not available on your plan.');
        }

        $reqLimit = $this->planMonthlyRequestLimit($store);
        if ($reqLimit === 0) {
            abort(403, 'AI features are not available on your plan.');
        }

        $used = $this->storeRequestsUsedThisMonth($store);
        if ($reqLimit !== -1 && $used >= $reqLimit) {
            abort(429, 'AI request limit reached for this billing month.');
        }

        $cap = $this->platformAi->monthlyTokenCap();
        if ($cap !== null) {
            $burned = $this->platformAi->tokensUsedThisCalendarMonth();
            if ($burned + $estimatedAdditionalTokens > $cap) {
                abort(429, 'Platform AI token budget for this month is exhausted.');
            }
        }
    }

    public function recordSuccessfulRequest(Store $store): void
    {
        $month = now()->format('Y-m');
        $limit = $this->planMonthlyRequestLimit($store);

        $usage = AiUsage::query()->firstOrCreate(
            [
                'store_id' => $store->id,
                'month_year' => $month,
            ],
            [
                'requests_used' => 0,
                'requests_limit' => $limit === -1 ? null : $limit,
            ],
        );

        $usage->increment('requests_used');
        if ($usage->requests_limit === null && $limit !== -1) {
            $usage->forceFill(['requests_limit' => $limit])->save();
        }
    }

    /**
     * @return array{requests_used: int, requests_limit: int|string, plan: string}
     */
    public function usageSnapshot(Store $store): array
    {
        $limit = $this->planMonthlyRequestLimit($store);
        $used = $this->storeRequestsUsedThisMonth($store);

        return [
            'requests_used' => $used,
            'requests_limit' => $limit === -1 ? 'unlimited' : $limit,
            'plan' => ($store->subscription_plan ?? SubscriptionPlan::Starter)->value,
        ];
    }
}
