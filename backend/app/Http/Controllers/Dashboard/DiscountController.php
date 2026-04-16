<?php
namespace App\Http\Controllers\Dashboard;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
class DiscountController extends Controller {
    private function store(Request $request) { return $request->user()->stores()->firstOrFail(); }
    public function index(Request $request): JsonResponse {
        $s = $this->store($request);
        return response()->json($s->discountCodes()->orderBy('created_at','desc')->paginate(20));
    }
    public function create(Request $request): JsonResponse {
        $s = $this->store($request);
        $v = $request->validate(['code'=>'required|string|max:50','discount_type'=>'required|in:percentage,fixed','discount_value'=>'required|numeric|min:0','minimum_order'=>'nullable|numeric','max_uses'=>'nullable|integer','starts_at'=>'nullable|date','ends_at'=>'nullable|date','description'=>'nullable|string','is_active'=>'nullable|boolean']);
        // Uppercase code
        $v['code'] = strtoupper($v['code']);
        $d = $s->discountCodes()->create($v);
        return response()->json($d, 201);
    }
    public function update(Request $request, string $id): JsonResponse {
        $d = $this->store($request)->discountCodes()->findOrFail($id);
        $d->update($request->validate(['code'=>'sometimes|string','discount_type'=>'sometimes|in:percentage,fixed','discount_value'=>'sometimes|numeric','minimum_order'=>'nullable|numeric','max_uses'=>'nullable|integer','starts_at'=>'nullable|date','ends_at'=>'nullable|date','is_active'=>'nullable|boolean']));
        return response()->json($d->fresh());
    }
    public function destroy(Request $request, string $id): JsonResponse {
        $this->store($request)->discountCodes()->findOrFail($id)->delete();
        return response()->json(['message'=>'Deleted.']);
    }
}
