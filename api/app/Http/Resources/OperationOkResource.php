<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Simple { "ok": true } for destructive / state-changing endpoints.
 */
class OperationOkResource extends JsonResource
{
    public static $wrap = null;

    /**
     * @return array{ok: true}
     */
    public function toArray(Request $request): array
    {
        return ['ok' => true];
    }
}
