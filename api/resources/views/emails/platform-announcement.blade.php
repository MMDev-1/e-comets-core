<x-mail::message>
{!! nl2br(e($plainBody)) !!}

Thanks,<br>
{{ config('app.name') }}
</x-mail::message>
