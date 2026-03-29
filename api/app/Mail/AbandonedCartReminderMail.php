<?php

namespace App\Mail;

use App\Models\AbandonedCart;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class AbandonedCartReminderMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public AbandonedCart $cart,
    ) {}

    public function envelope(): Envelope
    {
        $store = $this->cart->store;
        $subject = $store->abandoned_cart_email_subject ?? 'You left items in your cart';

        return new Envelope(
            subject: $subject,
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.abandoned-cart-reminder',
            with: [
                'cart' => $this->cart,
                'body' => $this->cart->store->abandoned_cart_email_content,
            ],
        );
    }
}
