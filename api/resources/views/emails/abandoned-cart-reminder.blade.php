<x-mail::message>
@if($body)
{!! nl2br(e($body)) !!}
@else
You still have items waiting in your cart at **{{ $cart->store->name }}**.
@endif

Thanks,<br>
{{ $cart->store->name }}
</x-mail::message>
