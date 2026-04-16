<?php
namespace App\Http\Controllers\Dashboard;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
class PaymentMethodController extends Controller {
    private function store(Request $r) { return $r->user()->stores()->firstOrFail(); }
    public function index(Request $r): JsonResponse { return response()->json($this->store($r)->paymentMethods()->orderBy('sort_order')->get()); }
    public function create(Request $r): JsonResponse {
        $v = $r->validate(['type'=>'required|in:cod,wish_transfer,bank_transfer','name'=>'required|string','instructions'=>'nullable|string','is_active'=>'nullable|boolean','sort_order'=>'nullable|integer']);
        return response()->json($this->store($r)->paymentMethods()->create($v), 201);
    }
    public function update(Request $r, string $id): JsonResponse {
        $m = $this->store($r)->paymentMethods()->findOrFail($id);
        $m->update($r->validate(['type'=>'sometimes|string','name'=>'sometimes|string','instructions'=>'nullable|string','is_active'=>'nullable|boolean','sort_order'=>'nullable|integer']));
        return response()->json($m->fresh());
    }
    public function destroy(Request $r, string $id): JsonResponse { $this->store($r)->paymentMethods()->findOrFail($id)->delete(); return response()->json(['message'=>'Deleted.']); }
}
