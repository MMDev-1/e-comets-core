<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Store;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;

class EmailService
{
    /**
     * Send order confirmation email to customer.
     */
    public function sendOrderEmail(string $orderId): void
    {
        $order = Order::with(['items.product', 'customer', 'store'])->find($orderId);
        if (!$order || !$order->customer?->email) return;

        Mail::send('emails.order-confirmation', compact('order'), function ($message) use ($order) {
            $message->to($order->customer->email, $order->customer->full_name)
                    ->subject("Order #{$order->order_number} Confirmed - {$order->store->name}");
        });
    }

    /**
     * Send newsletter broadcast to all active subscribers.
     */
    public function sendNewsletterBroadcast(string $storeId, string $subject, string $content): void
    {
        $store       = Store::find($storeId);
        $subscribers = $store?->newsletterSubscribers()->where('is_active', true)->pluck('email') ?? collect();

        foreach ($subscribers->chunk(50) as $batch) {
            foreach ($batch as $email) {
                try {
                    Mail::send('emails.newsletter', compact('content', 'store'), function ($message) use ($email, $subject) {
                        $message->to($email)->subject($subject);
                    });
                } catch (\Throwable $e) {
                    Log::error("Newsletter send failed for {$email}: {$e->getMessage()}");
                }
            }
        }
    }

    /**
     * Send abandoned cart recovery email.
     */
    public function sendAbandonedCartEmail(string $cartId): void
    {
        $cart  = \App\Models\AbandonedCart::with('store')->find($cartId);
        if (!$cart || !$cart->customer_email) return;

        $store = $cart->store;

        Mail::send('emails.abandoned-cart', compact('cart', 'store'), function ($message) use ($cart, $store) {
            $message->to($cart->customer_email, $cart->customer_name)
                    ->subject("You left something behind at {$store->name}");
        });

        $cart->update([
            'reminder_sent_at' => now(),
            'reminder_count'   => $cart->reminder_count + 1,
        ]);
    }

    /**
     * Send contact form email to store owner.
     */
    public function sendContactEmail(Store $store, array $data): void
    {
        $owner = $store->owner;
        if (!$owner?->email) return;

        Mail::send('emails.contact', compact('data', 'store'), function ($message) use ($owner, $data, $store) {
            $message->to($owner->email, $owner->name)
                    ->subject($data['subject'] ?? "Contact Form - {$store->name}")
                    ->replyTo($data['email'], $data['name']);
        });
    }

    /**
     * Send admin broadcast to all merchants.
     */
    public function sendAdminBroadcast(string $subject, string $content, string $target = 'all'): void
    {
        $query = \App\Models\User::whereHas('roles', fn($q) => $q->where('role', 'merchant'));

        $users = $query->pluck('email', 'name');

        foreach ($users as $name => $email) {
            try {
                Mail::send('emails.broadcast', compact('content'), function ($message) use ($email, $name, $subject) {
                    $message->to($email, $name)->subject($subject);
                });
            } catch (\Throwable $e) {
                Log::error("Broadcast send failed for {$email}: {$e->getMessage()}");
            }
        }
    }

    /**
     * Send subscription-related email.
     */
    public function sendSubscriptionEmail(string $storeId, string $type): void
    {
        $store = Store::with('owner')->find($storeId);
        if (!$store?->owner?->email) return;

        $subject = match ($type) {
            'trial_ending'        => "Your trial is ending soon - {$store->name}",
            'subscription_active' => "Subscription activated - {$store->name}",
            'payment_reminder'    => "Payment reminder - {$store->name}",
            default               => "Subscription update - {$store->name}",
        };

        Mail::send("emails.subscription.{$type}", compact('store'), function ($message) use ($store, $subject) {
            $message->to($store->owner->email, $store->owner->name)->subject($subject);
        });
    }
}
