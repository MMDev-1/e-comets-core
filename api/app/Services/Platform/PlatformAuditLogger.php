<?php

namespace App\Services\Platform;

use App\Models\PlatformAuditEvent;
use App\Models\User;

final class PlatformAuditLogger
{
    /**
     * @param  array<string, mixed>|null  $metadata
     */
    public function log(?User $user, string $action, ?string $subjectType = null, ?string $subjectId = null, ?array $metadata = null): void
    {
        PlatformAuditEvent::query()->create([
            'user_id' => $user?->id,
            'action' => $action,
            'subject_type' => $subjectType,
            'subject_id' => $subjectId,
            'metadata' => $metadata,
            'created_at' => now(),
        ]);
    }
}
