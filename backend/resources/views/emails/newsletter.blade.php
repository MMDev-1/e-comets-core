<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Newsletter</title></head>
<body style="font-family:Arial,sans-serif;background:#f4f4f4;margin:0;padding:0;">
    <div style="max-width:600px;margin:40px auto;background:#fff;border-radius:8px;padding:30px;">
        <h2>{{ $store->name }}</h2>
        <div>{!! nl2br(e($content)) !!}</div>
        <hr>
        <p style="color:#888;font-size:12px;">
            You received this email because you subscribed to {{ $store->name }}'s newsletter.
        </p>
    </div>
</body>
</html>
