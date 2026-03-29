<?php

namespace App\Jobs;

use App\Mail\OrderStatusUpdatedMail;
use App\Models\Order;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Mail;

class SendOrderStatusUpdatedJob implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public string $orderId,
        public string $previousStatus,
        public ?string $statusNote = null,
    ) {}

    public function handle(): void
    {
        $order = Order::query()
            ->with(['customer', 'store'])
            ->find($this->orderId);

        if ($order === null) {
            return;
        }

        $email = $order->customer?->email;
        if ($email === null || $email === '') {
            return;
        }

        Mail::to($email)->send(new OrderStatusUpdatedMail($order, $this->previousStatus, $this->statusNote));
    }
}
