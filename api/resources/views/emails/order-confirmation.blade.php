<x-mail::message>
# Thank you for your order

**Store:** {{ $order->store->name ?? 'Your store' }}

**Order:** {{ $order->order_number }}

**Total:** {{ $order->currency }} {{ $order->total }}

<x-mail::table>
| Item | Qty | Price |
|:-----|:---:|:------|
@foreach ($order->items as $line)
| {{ $line->name }} | {{ $line->quantity }} | {{ $line->total }} |
@endforeach
</x-mail::table>

We will email you again when your order status changes.

Thanks,<br>
{{ config('app.name') }}
</x-mail::message>
