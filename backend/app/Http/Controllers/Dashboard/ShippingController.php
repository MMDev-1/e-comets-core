<?php
namespace App\Http\Controllers\Dashboard;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
class ShippingController extends Controller {
    private function store(Request $r) { return $r->user()->stores()->firstOrFail(); }
    public function index(Request $r): JsonResponse { return response()->json($this->store($r)->shippingMethods()->orderBy('sort_order')->get()); }
    public function create(Request $r): JsonResponse {
        $v = $r->validate(['name'=>'required|string','description'=>'nullable|string','price'=>'required|numeric|min:0','estimated_days_min'=>'nullable|integer','estimated_days_max'=>'nullable|integer','is_active'=>'nullable|boolean','sort_order'=>'nullable|integer']);
        return response()->json($this->store($r)->shippingMethods()->create($v), 201);
    }
    public function update(Request $r, string $id): JsonResponse {
        $m = $this->store($r)->shippingMethods()->findOrFail($id);
        $m->update($r->validate(['name'=>'sometimes|string','description'=>'nullable|string','price'=>'sometimes|numeric','estimated_days_min'=>'nullable|integer','estimated_days_max'=>'nullable|integer','is_active'=>'nullable|boolean','sort_order'=>'nullable|integer']));
        return response()->json($m->fresh());
    }
    public function destroy(Request $r, string $id): JsonResponse { $this->store($r)->shippingMethods()->findOrFail($id)->delete(); return response()->json(['message'=>'Deleted.']); }
}
