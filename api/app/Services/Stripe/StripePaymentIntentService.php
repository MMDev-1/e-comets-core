<?php

namespace App\Services\Stripe;

use App\Models\Order;
use Illuminate\Validation\ValidationException;
use Stripe\Exception\ApiErrorException;
use Stripe\PaymentIntent;
use Stripe\Stripe;

class StripePaymentIntentService
{
    public function createOrRetrieveForOrder(Order $order): array
    {
        $secret = config('services.stripe.secret');
        if ($secret === null || $secret === '') {
            abort(503, 'Stripe is not configured.');
        }

        Stripe::setApiKey($secret);

        if ($order->paid_at !== null) {
            throw ValidationException::withMessages([
                'order' => ['Order is already paid.'],
            ]);
        }

        if ($order->stripe_payment_intent_id !== null && $order->stripe_payment_intent_id !== '') {
            try {
                $existing = PaymentIntent::retrieve($order->stripe_payment_intent_id);
            } catch (ApiErrorException) {
                $existing = null;
            }

            if ($existing !== null) {
                if ($existing->status === 'succeeded') {
                    throw ValidationException::withMessages([
                        'order' => ['Order is already paid.'],
                    ]);
                }

                if (in_array($existing->status, ['requires_payment_method', 'requires_confirmation', 'requires_action'], true)) {
                    return [
                        'client_secret' => (string) $existing->client_secret,
                        'payment_intent_id' => (string) $existing->id,
                    ];
                }
            }
        }

        $amountCents = (int) round(((float) $order->total) * 100);
        if ($amountCents < 1) {
            throw ValidationException::withMessages([
                'order' => ['Order total is too small for payment.'],
            ]);
        }

        try {
            $intent = PaymentIntent::create([
                'amount' => $amountCents,
                'currency' => strtolower((string) $order->currency),
                'metadata' => [
                    'order_id' => (string) $order->id,
                    'store_id' => (string) $order->store_id,
                ],
                'automatic_payment_methods' => ['enabled' => true],
            ]);
        } catch (ApiErrorException $e) {
            abort(502, 'Stripe error: '.$e->getMessage());
        }

        $order->update([
            'stripe_payment_intent_id' => $intent->id,
        ]);

        return [
            'client_secret' => (string) $intent->client_secret,
            'payment_intent_id' => (string) $intent->id,
        ];
    }
}
