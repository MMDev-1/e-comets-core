<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\AppRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AdminBroadcastRequest;
use App\Jobs\SendPlatformAnnouncementMailJob;
use App\Models\User;
use App\Services\Platform\PlatformAuditLogger;
use Illuminate\Http\JsonResponse;

class AdminCommunicationsController extends Controller
{
    public function __construct(
        private readonly PlatformAuditLogger $audit,
    ) {}

    public function broadcast(AdminBroadcastRequest $request): JsonResponse
    {
        $data = $request->validated();
        $subject = $data['subject'];
        $body = $data['body'];
        $audience = $data['audience'];

        $query = User::query()->whereNotNull('email')->where('email', '!=', '');

        if ($audience === 'merchants') {
            $query->whereHas('roles', fn ($q) => $q->where('role', AppRole::Merchant));
        }

        $emails = $query->pluck('email')->unique()->filter()->values();
        $count = 0;

        foreach ($emails as $email) {
            SendPlatformAnnouncementMailJob::dispatch((string) $email, $subject, $body);
            $count++;
        }

        $this->audit->log(
            $request->user(),
            'admin.communications.broadcast',
            null,
            null,
            [
                'audience' => $audience,
                'recipient_jobs' => $count,
            ]
        );

        return response()->json([
            'data' => [
                'queued' => $count,
                'audience' => $audience,
            ],
        ], 202);
    }
}
