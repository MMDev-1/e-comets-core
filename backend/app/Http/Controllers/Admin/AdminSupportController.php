<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SupportMessage;
use App\Models\Store;
use App\Events\NewSupportMessage;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class AdminSupportController extends Controller
{
    /** GET /api/admin/support - List all stores with their last message */
    public function index(): JsonResponse
    {
        $stores = Store::whereHas('supportMessages')
            ->with(['owner:id,name,email', 'supportMessages' => fn($q) => $q->latest()->limit(1)])
            ->get()
            ->map(function ($store) {
                $lastMsg = $store->supportMessages->first();
                $unread  = SupportMessage::where('store_id', $store->id)->where('sender_type', 'merchant')->where('is_read', false)->count();
                return array_merge($store->only(['id', 'name', 'slug']), [
                    'last_message' => $lastMsg,
                    'unread_count' => $unread,
                    'owner'        => $store->owner,
                ]);
            });

        return response()->json($stores);
    }

    /** GET /api/admin/support/{storeId} - Get messages for a store */
    public function messages(string $storeId): JsonResponse
    {
        $msgs = SupportMessage::where('store_id', $storeId)
            ->with('sender:id,name,avatar_url')
            ->orderBy('created_at')
            ->get();

        // Mark all merchant messages as read
        SupportMessage::where('store_id', $storeId)->where('sender_type', 'merchant')->update(['is_read' => true]);

        return response()->json($msgs);
    }

    /** POST /api/admin/support/{storeId}/reply - Admin sends reply */
    public function reply(Request $request, string $storeId): JsonResponse
    {
        $v   = $request->validate(['message' => 'required|string']);
        $msg = SupportMessage::create([
            'store_id'    => $storeId,
            'sender_id'   => $request->user()->id,
            'sender_type' => 'admin',
            'message'     => $v['message'],
        ]);

        broadcast(new NewSupportMessage($msg->load('sender')))->toOthers();

        return response()->json($msg, 201);
    }
}
