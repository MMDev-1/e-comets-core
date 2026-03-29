<?php

namespace App\Mail;

use App\Models\Product;
use App\Models\Store;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Collection;

class LowStockDigestMail extends Mailable
{
    use Queueable, SerializesModels;

    /**
     * @param  Collection<int, Product>  $products
     */
    public function __construct(
        public Store $store,
        public Collection $products,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Low stock alert: '.$this->store->name,
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.low-stock-digest',
            with: [
                'store' => $this->store,
                'products' => $this->products,
            ],
        );
    }
}
