<x-mail::message>
# Your order status was updated

**Store:** {{ $order->store->name ?? 'Store' }}

**Order:** {{ $order->order_number }}

**Previous status:** {{ ucfirst(str_replace('_', ' ', $previousStatus)) }}

**New status:** {{ ucfirst(str_replace('_', ' ', $order->status->value)) }}

@if ($statusNote)
**Note from the store:** {{ $statusNote }}
@endif

You can track your order from the store’s website using your email and order number.

Thanks,<br>
{{ config('app.name') }}
</x-mail::message>
