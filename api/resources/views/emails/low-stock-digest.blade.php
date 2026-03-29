<x-mail::message>
# Low stock — {{ $store->name }}

The following products are at or below their low-stock threshold:

@foreach($products as $product)
- **{{ $product->name }}** (SKU: {{ $product->sku ?? '—' }}) — quantity **{{ $product->quantity }}**, threshold **{{ $product->low_stock_threshold }}**
@endforeach

</x-mail::message>
