<?php

namespace App\Http\Requests\Merchant;

use App\Enums\StoreTheme;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CreateStoreRequest extends FormRequest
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
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/', 'unique:stores,slug'],
            'description' => ['nullable', 'string'],
            'theme' => ['sometimes', Rule::enum(StoreTheme::class)],
        ];
    }
}
