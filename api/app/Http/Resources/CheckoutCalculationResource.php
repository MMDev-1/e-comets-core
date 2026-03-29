<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Mirrors Edge Function calculate-checkout shape (no outer "data" wrapper).
 *
 * @property array{valid: bool, errors: list<string>, calculation: array<string, mixed>} $resource
 */
class CheckoutCalculationResource extends JsonResource
{
    public static $wrap = null;

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'valid' => $this->resource['valid'],
            'errors' => $this->resource['errors'],
            'calculation' => $this->resource['calculation'],
        ];
    }
}
