<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Contact Form</title></head>
<body style="font-family:Arial,sans-serif;">
    <h2>New Contact Form Message — {{ $store->name }}</h2>
    <p><strong>From:</strong> {{ $data['name'] }} ({{ $data['email'] }})</p>
    @if(isset($data['subject']))<p><strong>Subject:</strong> {{ $data['subject'] }}</p>@endif
    <p><strong>Message:</strong></p>
    <p>{{ $data['message'] }}</p>
</body>
</html>
