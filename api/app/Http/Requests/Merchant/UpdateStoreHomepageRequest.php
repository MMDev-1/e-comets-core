<?php

namespace App\Http\Requests\Merchant;

use App\Support\HomepageSectionType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateStoreHomepageRequest extends FormRequest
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
            'sections' => ['required', 'array', 'max:100'],
            'sections.*.id' => ['required', 'string', 'max:64'],
            'sections.*.type' => ['required', 'string', Rule::in(HomepageSectionType::VALUES)],
            'sections.*.title' => ['required', 'string', 'max:255'],
            'sections.*.enabled' => ['required', 'boolean'],
            'sections.*.settings' => ['nullable', 'array'],
        ];
    }
}
