<?php

namespace App\Http\Requests\Merchant;

use App\Models\Product;
use App\Models\Store;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class GenerateProductAiContentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'type' => ['required', Rule::in(['seo', 'description', 'all'])],
            'product_id' => ['nullable', 'uuid', 'exists:products,id'],
            'product_name' => ['required_without:product_id', 'nullable', 'string', 'max:255'],
            'short_description' => ['nullable', 'string', 'max:2000'],
            'category' => ['nullable', 'string', 'max:255'],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator): void {
            $pid = $this->input('product_id');
            if (! $pid) {
                return;
            }
            /** @var Store $store */
            $store = $this->route('store');
            $product = Product::query()->find($pid);
            if ($product === null || $product->store_id !== $store->id) {
                $validator->errors()->add('product_id', 'Product does not belong to this store.');
            }
        });
    }
}
