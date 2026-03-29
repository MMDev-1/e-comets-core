<?php

namespace App\Jobs;

use App\Mail\AbandonedCartReminderMail;
use App\Models\AbandonedCart;
use App\Models\Store;
use Carbon\Carbon;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Mail;

class ProcessAbandonedCartRemindersJob implements ShouldQueue
{
    use Queueable;

    public function handle(): void
    {
        $stores = Store::query()
            ->where('is_active', true)
            ->where('abandoned_cart_enabled', true)
            ->cursor();

        foreach ($stores as $store) {
            $this->processStore($store);
        }
    }

    private function processStore(Store $store): void
    {
        $delayHours = max(1, (int) $store->abandoned_cart_delay_hours);
        $maxReminders = max(1, (int) $store->abandoned_cart_max_reminders);
        $cutoff = Carbon::now()->subHours($delayHours);

        AbandonedCart::query()
            ->where('store_id', $store->id)
            ->where('is_active', true)
            ->whereNull('recovered_at')
            ->where('updated_at', '<=', $cutoff)
            ->where('reminder_count', '<', $maxReminders)
            ->where(function ($q): void {
                $q->whereNull('reminder_sent_at')
                    ->orWhere('reminder_sent_at', '<=', Carbon::now()->subHours(24));
            })
            ->orderBy('updated_at')
            ->limit(100)
            ->cursor()
            ->each(function (AbandonedCart $cart): void {
                $email = $cart->customer_email;
                if ($email === '') {
                    return;
                }

                $cart->loadMissing('store');
                Mail::to($email)->send(new AbandonedCartReminderMail($cart));

                $cart->forceFill([
                    'reminder_sent_at' => now(),
                    'reminder_count' => ((int) $cart->reminder_count) + 1,
                ])->save();
            });
    }
}
