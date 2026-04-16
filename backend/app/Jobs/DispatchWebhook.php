<?php
namespace App\Jobs;
use App\Services\WebhookService;
use App\Models\WebhookIdempotency;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
class DispatchWebhook implements ShouldQueue {
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;
    public int $tries = 3;
    public int $backoff = 60;
    public function __construct(
        public string $url, public string $event, public array $payload,
        public string $secret, public string $storeId, public string $idempotencyKey
    ) {}
    public function handle(): void {
        // Idempotency check
        if (WebhookIdempotency::where('idempotency_key', $this->idempotencyKey)->exists()) return;
        $body = json_encode(['event'=>$this->event,'data'=>$this->payload,'timestamp'=>now()->toIso8601String()]);
        $sig  = WebhookService::sign($body, $this->secret);
        try {
            $response = Http::withHeaders(['X-Webhook-Signature'=>$sig,'Content-Type'=>'application/json','X-Event'=>$this->event])
                ->timeout(10)->post($this->url, json_decode($body, true));
            WebhookIdempotency::create(['idempotency_key'=>$this->idempotencyKey,'webhook_type'=>$this->event,'store_id'=>$this->storeId,'result'=>['status'=>$response->status()]]);
            if (!$response->successful()) $this->fail(new \Exception("Webhook returned {$response->status()}"));
        } catch (\Throwable $e) {
            Log::error("Webhook dispatch failed: {$e->getMessage()}");
            throw $e;
        }
    }
}
