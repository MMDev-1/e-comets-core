<?php

namespace App\Http\Controllers\Api\V1\Webhooks;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Stripe\Event;
use Stripe\Exception\SignatureVerificationException;
use Stripe\PaymentIntent;
use Stripe\Webhook;
use UnexpectedValueException;

class StripeWebhookController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $secret = config('services.stripe.webhook_secret');
        if ($secret === null || $secret === '') {
            return response('Webhook not configured.', 503);
        }

        $payload = $request->getContent();
        $sigHeader = $request->header('Stripe-Signature', '');

        try {
            $event = Webhook::constructEvent($payload, $sigHeader, $secret);
        } catch (UnexpectedValueException|SignatureVerificationException) {
            return response('Invalid payload or signature.', 400);
        }

        if ($event->type === 'payment_intent.succeeded') {
            $this->handlePaymentIntentSucceeded($event);
        }

        return response('OK', 200);
    }

    private function handlePaymentIntentSucceeded(Event $event): void
    {
        /** @var PaymentIntent $pi */
        $pi = $event->data->object;
        $orderId = $pi->metadata['order_id'] ?? null;
        if ($orderId === null || $orderId === '') {
            return;
        }

        $order = Order::query()->whereKey($orderId)->first();
        if ($order === null) {
            return;
        }

        if ((string) $order->stripe_payment_intent_id !== (string) $pi->id) {
            return;
        }

        if ($order->paid_at !== null) {
            return;
        }

        $order->update([
            'paid_at' => now(),
            'payment_method' => 'stripe',
        ]);
    }
}
