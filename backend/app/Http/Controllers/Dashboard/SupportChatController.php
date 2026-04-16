<?php
namespace App\Http\Controllers\Dashboard;
use App\Http\Controllers\Controller;
use App\Models\SupportMessage;
use App\Events\NewSupportMessage;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
class SupportChatController extends Controller {
    private function store(Request $r) { return $r->user()->stores()->firstOrFail(); }
    public function index(Request $r): JsonResponse {
        $s    = $this->store($r);
        $msgs = SupportMessage::where('store_id', $s->id)->with('sender')->orderBy('created_at')->get();
        return response()->json($msgs);
    }
    public function send(Request $r): JsonResponse {
        $s = $this->store($r);
        $v = $r->validate(['message'=>'required|string']);
        $msg = SupportMessage::create(['store_id'=>$s->id,'sender_id'=>$r->user()->id,'sender_type'=>'merchant','message'=>$v['message']]);
        broadcast(new NewSupportMessage($msg))->toOthers();
        return response()->json($msg, 201);
    }
    public function markRead(Request $r, string $storeId): JsonResponse {
        SupportMessage::where('store_id', $storeId)->where('sender_type','admin')->update(['is_read'=>true]);
        return response()->json(['message'=>'Marked as read.']);
    }
}
