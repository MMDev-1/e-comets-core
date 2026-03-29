<?php

namespace App\Http\Requests\Merchant;

use App\Models\DiscountCode;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateDiscountCodeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('code')) {
            $this->merge(['code' => strtoupper(trim((string) $this->input('code')))]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $store = $this->route('store');
        $storeId = $store?->id ?? $store;
        /** @var DiscountCode|null $discount */
        $discount = $this->route('discount');

        return [
            'code' => [
                'sometimes',
                'required',
                'string',
                'max:64',
                Rule::unique('discount_codes', 'code')
                    ->where(fn ($q) => $q->where('store_id', $storeId))
                    ->ignore($discount?->id),
            ],
            'description' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'discount_type' => ['sometimes', 'required', 'string', Rule::in(['fixed', 'percentage', 'percent'])],
            'discount_value' => ['sometimes', 'required', 'numeric', 'min:0'],
            'minimum_order' => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'max_uses' => ['sometimes', 'nullable', 'integer', 'min:1'],
            'starts_at' => ['sometimes', 'nullable', 'date'],
            'ends_at' => ['sometimes', 'nullable', 'date', 'after_or_equal:starts_at'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
