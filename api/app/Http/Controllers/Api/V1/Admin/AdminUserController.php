<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Actions\Admin\SyncAdminUserRolesAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\PatchAdminUserRolesRequest;
use App\Http\Resources\AdminUserSummaryResource;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\Platform\PlatformAuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AdminUserController extends Controller
{
    public function __construct(
        private readonly PlatformAuditLogger $audit,
    ) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $users = User::query()
            ->with('roles')
            ->orderByDesc('created_at')
            ->paginate($request->integer('per_page', 25));

        return AdminUserSummaryResource::collection($users);
    }

    public function show(User $user): JsonResponse
    {
        $user->load(['roles', 'profile']);

        return UserResource::make($user)->response();
    }

    public function updateRoles(PatchAdminUserRolesRequest $request, User $user, SyncAdminUserRolesAction $action): JsonResponse
    {
        $roles = $request->validated()['roles'];
        $updated = $action->execute($request->user(), $user, $roles);

        $this->audit->log(
            $request->user(),
            'admin.user.roles_updated',
            User::class,
            (string) $updated->id,
            ['roles' => $roles]
        );

        $updated->load(['roles', 'profile']);

        return UserResource::make($updated)->response();
    }
}
