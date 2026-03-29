<?php

namespace App\Jobs;

use App\Mail\OrderConfirmationMail;
use App\Models\Order;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Mail;

class SendOrderConfirmationJob implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public string $orderId,
    ) {}

    public function handle(): void
    {
        $order = Order::query()
            ->with(['customer', 'store', 'items'])
            ->find($this->orderId);

        if ($order === null) {
            return;
        }

        $email = $order->customer?->email;
        if ($email === null || $email === '') {
            return;
        }

        Mail::to($email)->send(new OrderConfirmationMail($order));
    }
}
