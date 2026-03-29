<?php

namespace App\Mail;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class OrderStatusUpdatedMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public Order $order,
        public string $previousStatus,
        public ?string $statusNote = null,
    ) {}

    public function envelope(): Envelope
    {
        $label = $this->order->status?->value ?? 'updated';

        return new Envelope(
            subject: 'Order update — '.$this->order->order_number.' — '.ucfirst(str_replace('_', ' ', $label)),
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.order-status-updated',
        );
    }
}
