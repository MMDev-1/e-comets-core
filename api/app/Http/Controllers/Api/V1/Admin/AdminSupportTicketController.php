<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AdminPatchSupportTicketRequest;
use App\Http\Requests\Admin\AdminStoreSupportTicketRequest;
use App\Http\Requests\Admin\AdminSupportTicketReplyRequest;
use App\Http\Resources\PlatformSupportTicketResource;
use App\Models\PlatformSupportMessage;
use App\Models\PlatformSupportTicket;
use App\Services\Platform\PlatformAuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AdminSupportTicketController extends Controller
{
    public function __construct(
        private readonly PlatformAuditLogger $audit,
    ) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $rows = PlatformSupportTicket::query()
            ->orderByDesc('created_at')
            ->paginate($request->integer('per_page', 25));

        return PlatformSupportTicketResource::collection($rows);
    }

    public function store(AdminStoreSupportTicketRequest $request): JsonResponse
    {
        $v = $request->validated();
        $ticket = PlatformSupportTicket::query()->create([
            'from_email' => $v['from_email'],
            'subject' => $v['subject'],
            'body' => $v['body'],
            'status' => 'open',
        ]);

        $this->audit->log(
            $request->user(),
            'admin.support_ticket.created',
            PlatformSupportTicket::class,
            (string) $ticket->id,
            ['from_email' => $ticket->from_email]
        );

        return PlatformSupportTicketResource::make($ticket)->response()->setStatusCode(201);
    }

    public function show(PlatformSupportTicket $platformSupportTicket): JsonResponse
    {
        $platformSupportTicket->load(['messages.user:id,name,email']);

        return PlatformSupportTicketResource::make($platformSupportTicket)->response();
    }

    public function update(AdminPatchSupportTicketRequest $request, PlatformSupportTicket $platformSupportTicket): JsonResponse
    {
        $platformSupportTicket->update($request->validated());

        $this->audit->log(
            $request->user(),
            'admin.support_ticket.updated',
            PlatformSupportTicket::class,
            (string) $platformSupportTicket->id,
            ['status' => $platformSupportTicket->status]
        );

        return PlatformSupportTicketResource::make($platformSupportTicket->fresh())->response();
    }

    public function reply(AdminSupportTicketReplyRequest $request, PlatformSupportTicket $platformSupportTicket): JsonResponse
    {
        PlatformSupportMessage::query()->create([
            'ticket_id' => $platformSupportTicket->id,
            'user_id' => $request->user()->id,
            'from_admin' => true,
            'body' => $request->validated()['body'],
            'created_at' => now(),
        ]);

        $this->audit->log(
            $request->user(),
            'admin.support_ticket.replied',
            PlatformSupportTicket::class,
            (string) $platformSupportTicket->id,
        );

        $platformSupportTicket->load(['messages.user:id,name,email']);

        return PlatformSupportTicketResource::make($platformSupportTicket)->response();
    }
}
