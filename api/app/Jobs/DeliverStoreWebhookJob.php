<?php

namespace App\Jobs;

use App\Models\StoreWebhook;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Http;

class DeliverStoreWebhookJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 4;

    /**
     * @param  array<string, mixed>  $payload
     */
    public function __construct(
        public string $webhookId,
        public string $event,
        public array $payload,
    ) {}

    /**
     * @return list<int>
     */
    public function backoff(): array
    {
        return [10, 60, 300];
    }

    public function handle(): void
    {
        $hook = StoreWebhook::query()->find($this->webhookId);
        if ($hook === null || ! $hook->is_active) {
            return;
        }

        if (! $hook->listensTo($this->event)) {
            return;
        }

        $body = json_encode([
            'event' => $this->event,
            'data' => $this->payload,
        ], JSON_THROW_ON_ERROR);

        $headers = [
            'Content-Type' => 'application/json',
            'User-Agent' => 'Ecomets-Webhooks/1',
        ];

        if ($hook->signing_secret !== null && $hook->signing_secret !== '') {
            $headers['X-Ecomets-Signature'] = hash_hmac('sha256', $body, $hook->signing_secret);
        }

        Http::timeout(15)
            ->withHeaders($headers)
            ->withBody($body, 'application/json')
            ->post($hook->url)
            ->throw();
    }
}
