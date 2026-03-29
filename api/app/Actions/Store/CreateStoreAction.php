<?php

namespace App\Actions\Store;

use App\Enums\StoreTheme;
use App\Enums\SubscriptionPlan;
use App\Enums\SubscriptionStatus;
use App\Models\Store;
use App\Models\User;
use App\Services\Billing\PlanLimitsService;
use App\Services\Tenancy\TenantAccessService;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class CreateStoreAction
{
    public function __construct(
        private readonly PlanLimitsService $planLimits,
        private readonly TenantAccessService $tenantAccess,
    ) {}

    /**
     * @param  array{name: string, slug: string, description?: string|null, theme?: string|null}  $data
     */
    public function execute(User $user, array $data): Store
    {
        $this->tenantAccess->assertMerchantOrAdmin($user);

        return DB::transaction(function () use ($user, $data) {
            $ownedCount = Store::query()->where('owner_id', $user->id)->lockForUpdate()->count();

            $primary = $user->stores()->first();
            $plan = $primary?->subscription_plan ?? SubscriptionPlan::Starter;
            $limits = $this->planLimits->forPlan($plan);
            $maxStores = $limits['max_stores'];

            if ($maxStores !== -1 && $ownedCount >= $maxStores) {
                throw ValidationException::withMessages([
                    'slug' => ['Store limit reached for your subscription plan.'],
                ]);
            }

            $rawTheme = $data['theme'] ?? null;
            $theme = match (true) {
                $rawTheme instanceof StoreTheme => $rawTheme,
                is_string($rawTheme) => StoreTheme::tryFrom($rawTheme) ?? StoreTheme::Fashion,
                default => StoreTheme::Fashion,
            };

            return Store::query()->create([
                'owner_id' => $user->id,
                'name' => $data['name'],
                'slug' => $data['slug'],
                'description' => $data['description'] ?? null,
                'theme' => $theme,
                'subscription_status' => SubscriptionStatus::Trial,
                'subscription_plan' => SubscriptionPlan::Starter,
                'trial_ends_at' => now()->addDays(7),
            ]);
        });
    }
}
