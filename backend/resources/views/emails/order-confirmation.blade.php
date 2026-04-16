<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Order #{{ $order->order_number }} Confirmed</title>
    <style>
        body { font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 40px auto; background: #fff; border-radius: 8px; overflow: hidden; }
        .header { background: #1a1a2e; color: #fff; padding: 30px; text-align: center; }
        .body { padding: 30px; }
        .order-item { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
        .totals { margin-top: 20px; }
        .total-row { display: flex; justify-content: space-between; padding: 5px 0; }
        .total-row.final { font-weight: bold; font-size: 18px; border-top: 2px solid #333; padding-top: 10px; }
        .footer { background: #f4f4f4; padding: 20px; text-align: center; color: #888; font-size: 12px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>{{ $order->store->name }}</h1>
            <p>Order Confirmed!</p>
        </div>
        <div class="body">
            <p>Hi {{ $order->customer?->full_name ?? 'Customer' }},</p>
            <p>Thank you for your order. We've received your order and are processing it now.</p>
            <p><strong>Order #{{ $order->order_number }}</strong></p>

            <h3>Order Items</h3>
            @foreach($order->items as $item)
            <div class="order-item">
                <span>{{ $item->product_name }} @if($item->variant_title)({{ $item->variant_title }})@endif × {{ $item->quantity }}</span>
                <span>${{ number_format($item->total, 2) }}</span>
            </div>
            @endforeach

            <div class="totals">
                <div class="total-row"><span>Subtotal</span><span>${{ number_format($order->subtotal, 2) }}</span></div>
                @if($order->discount_amount > 0)
                <div class="total-row"><span>Discount</span><span>-${{ number_format($order->discount_amount, 2) }}</span></div>
                @endif
                <div class="total-row"><span>Shipping</span><span>${{ number_format($order->shipping_amount, 2) }}</span></div>
                @if($order->tax_amount > 0)
                <div class="total-row"><span>Tax</span><span>${{ number_format($order->tax_amount, 2) }}</span></div>
                @endif
                <div class="total-row final"><span>Total</span><span>${{ number_format($order->total, 2) }}</span></div>
            </div>
        </div>
        <div class="footer">
            <p>© {{ date('Y') }} {{ $order->store->name }}. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
