<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>You left something behind!</title></head>
<body style="font-family:Arial,sans-serif;background:#f4f4f4;margin:0;padding:0;">
    <div style="max-width:600px;margin:40px auto;background:#fff;border-radius:8px;padding:30px;">
        <h2>{{ $store->name }}</h2>
        <p>Hi {{ $cart->customer_name ?? 'there' }},</p>
        <p>You left something behind! Your cart is waiting for you.</p>
        <p>
            <a href="{{ url('/store/' . $store->slug . '/cart') }}"
               style="background:#1a1a2e;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block;">
                Return to Cart
            </a>
        </p>
        <p style="color:#888;font-size:12px;">© {{ date('Y') }} {{ $store->name }}.</p>
    </div>
</body>
</html>
