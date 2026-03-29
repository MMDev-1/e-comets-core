<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Login / register payload (no outer "data" wrapper).
 *
 * @property array{user: User, token: string} $resource
 */
class AccessTokenResponseResource extends JsonResource
{
    public static $wrap = null;

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        /** @var User $user */
        $user = $this->resource['user'];

        return [
            'user' => UserResource::make($user->load('profile', 'roles'))->resolve(),
            'token' => $this->resource['token'],
            'token_type' => 'Bearer',
        ];
    }
}
