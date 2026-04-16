<?php
namespace App\Http\Controllers\Dashboard;
use App\Http\Controllers\Controller;
use App\Models\SubscriptionInvoice;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
class SubscriptionController extends Controller {
    private function store(Request $r) { return $r->user()->stores()->firstOrFail(); }
    public function show(Request $r): JsonResponse {
        $s = $this->store($r);
        return response()->json(['store'=>$s->only(['subscription_plan','subscription_status','trial_ends_at']),'invoices'=>$s->subscriptionInvoices()->orderBy('created_at','desc')->limit(10)->get()]);
    }
    public function submitPayment(Request $r): JsonResponse {
        $s = $this->store($r);
        $v = $r->validate(['invoice_id'=>'required|string','payment_method'=>'required|string','payment_reference'=>'required|string']);
        $inv = $s->subscriptionInvoices()->findOrFail($v['invoice_id']);
        $inv->update(['status'=>'pending','payment_method'=>$v['payment_method'],'payment_reference'=>$v['payment_reference']]);
        return response()->json(['message'=>'Payment submitted for review.', 'invoice'=>$inv->fresh()]);
    }
}
