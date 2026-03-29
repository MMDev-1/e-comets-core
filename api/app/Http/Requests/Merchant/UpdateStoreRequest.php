<?php

namespace App\Http\Requests\Merchant;

use App\Enums\StoreTheme;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateStoreRequest extends FormRequest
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
            'name' => ['sometimes', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'theme' => ['sometimes', Rule::enum(StoreTheme::class)],
            'primary_color' => ['nullable', 'string', 'max:32'],
            'logo_url' => ['nullable', 'string', 'max:2048'],
            'banner_url' => ['nullable', 'string', 'max:2048'],
            'is_active' => ['sometimes', 'boolean'],
            'settings' => ['nullable', 'array'],
            'abandoned_cart_enabled' => ['sometimes', 'boolean'],
            'abandoned_cart_delay_hours' => ['sometimes', 'integer', 'min:1', 'max:720'],
            'abandoned_cart_max_reminders' => ['sometimes', 'integer', 'min:1', 'max:20'],
            'abandoned_cart_email_subject' => ['nullable', 'string', 'max:255'],
            'abandoned_cart_email_content' => ['nullable', 'string'],
        ];
    }
}
