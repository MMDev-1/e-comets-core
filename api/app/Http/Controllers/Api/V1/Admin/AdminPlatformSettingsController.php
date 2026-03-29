<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\SubscriptionSetting;
use App\Services\Platform\PlatformAuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class AdminPlatformSettingsController extends Controller
{
    private const ALLOWED_KEYS = [
        'platform.support_email' => ['nullable', 'email', 'max:255'],
        'platform.maintenance_message' => ['nullable', 'string', 'max:2000'],
        'platform.ai_enabled' => ['nullable', 'string', 'in:0,1,true,false'],
        'platform.ai_monthly_token_cap' => ['nullable', 'integer', 'min:0', 'max:1000000000'],
    ];

    public function __construct(
        private readonly PlatformAuditLogger $audit,
    ) {}

    public function index(): JsonResponse
    {
        $existing = SubscriptionSetting::query()
            ->whereIn('setting_key', array_keys(self::ALLOWED_KEYS))
            ->get()
            ->keyBy('setting_key');

        $data = collect(array_keys(self::ALLOWED_KEYS))->map(function (string $key) use ($existing) {
            $row = $existing->get($key);

            return [
                'id' => $row?->id,
                'setting_key' => $key,
                'setting_value' => $row?->setting_value ?? '',
                'description' => $row?->description,
                'updated_at' => $row?->updated_at?->toIso8601String(),
            ];
        })->values();

        return response()->json(['data' => $data]);
    }

    public function update(Request $request): JsonResponse
    {
        $payload = $request->validate([
            'settings' => ['required', 'array'],
        ]);

        foreach ($payload['settings'] as $key => $value) {
            if (! array_key_exists($key, self::ALLOWED_KEYS)) {
                throw ValidationException::withMessages([
                    'settings' => ["Unknown or disallowed setting key: {$key}"],
                ]);
            }

            Validator::make(
                ['value' => $value],
                ['value' => self::ALLOWED_KEYS[$key]]
            )->validate();
        }

        foreach ($payload['settings'] as $key => $value) {
            SubscriptionSetting::query()->updateOrCreate(
                ['setting_key' => $key],
                [
                    'setting_value' => $value ?? '',
                    'description' => match ($key) {
                        'platform.support_email' => 'Public support contact shown in admin tooling',
                        'platform.maintenance_message' => 'Optional banner copy for maintenance',
                        'platform.ai_enabled' => 'Feature flag: AI features (0/1 or true/false)',
                        'platform.ai_monthly_token_cap' => 'Soft cap for monthly AI token budget (integer)',
                        default => null,
                    },
                ]
            );
        }

        $this->audit->log(
            $request->user(),
            'admin.platform_settings.updated',
            null,
            null,
            ['keys' => array_keys($payload['settings'])]
        );

        return $this->index();
    }
}
