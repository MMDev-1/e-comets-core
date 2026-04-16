<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family:Arial,sans-serif;">
    <h2>{{ $store->name }}</h2>
    <p>Hi {{ $store->owner->name }},</p>
    <p>This is a subscription update for your store.</p>
    <p>© {{ date('Y') }} e-comets.</p>
</body>
</html>
