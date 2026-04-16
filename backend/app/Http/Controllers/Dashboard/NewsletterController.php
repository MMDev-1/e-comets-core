<?php
namespace App\Http\Controllers\Dashboard;
use App\Http\Controllers\Controller;
use App\Jobs\SendNewsletterBroadcast;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
class NewsletterController extends Controller {
    private function store(Request $r) { return $r->user()->stores()->firstOrFail(); }
    public function index(Request $r): JsonResponse {
        $s = $this->store($r);
        $q = $s->newsletterSubscribers();
        if ($r->filled('search')) $q->where('email','like','%'.$r->query('search').'%');
        return response()->json($q->orderBy('subscribed_at','desc')->paginate(50));
    }
    public function broadcast(Request $r): JsonResponse {
        $s = $this->store($r);
        $v = $r->validate(['subject'=>'required|string','content'=>'required|string']);
        SendNewsletterBroadcast::dispatch($s->id, $v['subject'], $v['content']);
        return response()->json(['message'=>'Newsletter queued for sending.']);
    }
    public function destroy(Request $r, string $id): JsonResponse {
        $sub = $this->store($r)->newsletterSubscribers()->findOrFail($id);
        $sub->delete();
        return response()->json(['message'=>'Subscriber removed.']);
    }
}
