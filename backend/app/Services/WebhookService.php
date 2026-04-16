<?php

namespace App\Services;

use App\Jobs\DispatchWebhook;
use App\Models\Store;
use App\Models\WebhookIdempotency;
use Illuminate\Support\Facades\Log;

class WebhookService
{
    /**
     * Dispatch a webhook event for a store.
     * Webhooks are stored in store.settings.webhooks array.
     */
    public function dispatch(string $storeId, string $event, array $payload): void
    {
        $store = Store::find($storeId);
        if (!$store) return;

        $webhooks = $store->settings['webhooks'] ?? [];

        foreach ($webhooks as $webhook) {
            if (empty($webhook['url']) || !($webhook['is_active'] ?? true)) continue;

            $subscribedEvents = $webhook['events'] ?? [];
            if (!in_array($event, $subscribedEvents) && !in_array('*', $subscribedEvents)) continue;

            // Generate idempotency key
            $idempotencyKey = md5("{$storeId}.{$event}." . json_encode($payload) . time());

            // Dispatch webhook job
            DispatchWebhook::dispatch(
                $webhook['url'],
                $event,
                $payload,
                $webhook['secret'] ?? '',
                $storeId,
                $idempotencyKey
            );
        }
    }

    /**
     * Sign a webhook payload with HMAC-SHA256.
     */
    public static function sign(string $payload, string $secret): string
    {
        return 'sha256=' . hash_hmac('sha256', $payload, $secret);
    }

    /**
     * Verify a webhook signature.
     */
    public static function verify(string $payload, string $secret, string $signature): bool
    {
        return hash_equals(self::sign($payload, $secret), $signature);
    }
}
