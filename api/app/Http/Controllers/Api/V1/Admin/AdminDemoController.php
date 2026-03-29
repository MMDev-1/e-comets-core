<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Actions\Admin\SeedDemoMerchantDataAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AdminDemoSeedRequest;
use App\Services\Platform\PlatformAuditLogger;
use Illuminate\Http\JsonResponse;

class AdminDemoController extends Controller
{
    public function __construct(
        private readonly PlatformAuditLogger $audit,
    ) {}

    public function seed(AdminDemoSeedRequest $request, SeedDemoMerchantDataAction $action): JsonResponse
    {
        $result = $action->execute();

        if ($result['created']) {
            $this->audit->log(
                $request->user(),
                'admin.demo.seeded',
                null,
                null,
                ['store_id' => $result['store_id']]
            );
        }

        return response()->json(['data' => $result]);
    }
}
