<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\PlatformAuditEventResource;
use App\Models\PlatformAuditEvent;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AdminActivityController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $events = PlatformAuditEvent::query()
            ->with('user:id,name,email')
            ->orderByDesc('created_at')
            ->paginate($request->integer('per_page', 50));

        return PlatformAuditEventResource::collection($events);
    }
}
