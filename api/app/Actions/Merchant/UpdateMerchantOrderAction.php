<?php

namespace App\Actions\Merchant;

use App\Enums\OrderStatus;
use App\Jobs\SendOrderStatusUpdatedJob;
use App\Models\Order;
use App\Models\OrderStatusHistory;
use App\Models\User;

final class UpdateMerchantOrderAction
{
    /**
     * @param  array<string, mixed>  $extra
     */
    public function execute(Order $order, OrderStatus $status, ?User $user = null, ?string $statusNote = null, array $extra = []): Order
    {
        if (array_key_exists('paid_at', $extra)) {
            $order->paid_at = $extra['paid_at'];
        }
        foreach (['refund_amount', 'refund_reason', 'refund_status'] as $field) {
            if (array_key_exists($field, $extra)) {
                $order->{$field} = $extra[$field];
            }
        }
        if (array_key_exists('refunded_at', $extra)) {
            $order->refunded_at = $extra['refunded_at'];
        }

        $previous = $order->status;

        $order->status = $status;

        match ($status) {
            OrderStatus::Shipped => $order->shipped_at ??= now(),
            OrderStatus::Delivered => $order->delivered_at ??= now(),
            OrderStatus::Canceled => $order->canceled_at ??= now(),
            default => null,
        };

        $order->save();

        if ($previous !== $status) {
            OrderStatusHistory::query()->create([
                'order_id' => $order->id,
                'status' => $status->value,
                'notes' => $statusNote,
                'created_by' => $user?->id,
                'created_at' => now(),
            ]);

            SendOrderStatusUpdatedJob::dispatch(
                (string) $order->id,
                $previous->value,
                $statusNote,
            );
        }

        return $order->fresh()->load(['items', 'store', 'statusHistory.creator', 'customer']);
    }
}
