<?php

namespace App\Http\Requests\Merchant;

use App\Enums\OrderStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PatchMerchantOrderRequest extends FormRequest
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
            'status' => ['required', 'string', Rule::enum(OrderStatus::class)],
            'status_note' => ['nullable', 'string', 'max:500'],
            'paid_at' => ['sometimes', 'nullable', 'date'],
            'refund_amount' => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'refund_reason' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'refund_status' => ['sometimes', 'nullable', 'string', 'max:64'],
            'refunded_at' => ['sometimes', 'nullable', 'date'],
        ];
    }
}
