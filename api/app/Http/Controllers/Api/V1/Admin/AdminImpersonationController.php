<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\AccessTokenResponseResource;
use App\Models\User;
use App\Services\Platform\PlatformAuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminImpersonationController extends Controller
{
    public function __construct(
        private readonly PlatformAuditLogger $audit,
    ) {}

    public function store(Request $request, User $user): JsonResponse
    {
        $admin = $request->user();

        if ($user->id === $admin->id) {
            abort(422, 'Cannot impersonate yourself.');
        }

        if ($user->isAdmin()) {
            abort(403, 'Cannot impersonate an administrator.');
        }

        $tokenName = 'impersonation:'.$admin->id;
        $plain = $user->createToken($tokenName)->plainTextToken;

        $this->audit->log(
            $admin,
            'admin.user.impersonated',
            User::class,
            (string) $user->id,
            ['target_email' => $user->email]
        );

        $user->load('profile', 'roles');

        return AccessTokenResponseResource::make([
            'user' => $user,
            'token' => $plain,
        ])->response()->setStatusCode(201);
    }
}
