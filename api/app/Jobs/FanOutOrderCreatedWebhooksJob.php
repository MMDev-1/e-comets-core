<?php

namespace App\Jobs;

use App\Models\Order;
use App\Models\StoreWebhook;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Bus;

class FanOutOrderCreatedWebhooksJob implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public string $orderId,
    ) {}

    public function handle(): void
    {
        $order = Order::query()
            ->with(['customer', 'items', 'store'])
            ->find($this->orderId);

        if ($order === null) {
            return;
        }

        $payload = [
            'order' => [
                'id' => $order->id,
                'order_number' => $order->order_number,
                'status' => $order->status?->value,
                'total' => (string) $order->total,
                'currency' => $order->currency,
                'customer_email' => $order->customer?->email,
                'created_at' => $order->created_at?->toIso8601String(),
            ],
        ];

        StoreWebhook::query()
            ->where('store_id', $order->store_id)
            ->where('is_active', true)
            ->orderBy('created_at')
            ->get()
            ->each(function (StoreWebhook $webhook) use ($payload): void {
                Bus::dispatchSync(new DeliverStoreWebhookJob($webhook->id, 'order.created', $payload));
            });
    }
}
