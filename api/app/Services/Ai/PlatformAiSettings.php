<?php

namespace App\Services\Ai;

use App\Models\AiExecutionLog;
use App\Models\SubscriptionSetting;

/**
 * Reads platform-level AI flags from subscription_settings (admin whitelist).
 */
final class PlatformAiSettings
{
    public function isAiEnabled(): bool
    {
        $v = SubscriptionSetting::query()
            ->where('setting_key', 'platform.ai_enabled')
            ->value('setting_value');

        return $this->isTruthy($v);
    }

    /**
     * null = no cap configured (unlimited platform budget).
     */
    public function monthlyTokenCap(): ?int
    {
        $v = SubscriptionSetting::query()
            ->where('setting_key', 'platform.ai_monthly_token_cap')
            ->value('setting_value');
        if ($v === null || $v === '') {
            return null;
        }

        return max(0, (int) $v);
    }

    public function tokensUsedThisCalendarMonth(): int
    {
        $start = now()->startOfMonth();
        $end = now()->endOfMonth();

        return (int) AiExecutionLog::query()
            ->whereBetween('created_at', [$start, $end])
            ->sum('total_tokens');
    }

    private function isTruthy(mixed $v): bool
    {
        if ($v === null) {
            return false;
        }
        $s = strtolower(trim((string) $v));

        return in_array($s, ['1', 'true', 'yes', 'on'], true);
    }
}
