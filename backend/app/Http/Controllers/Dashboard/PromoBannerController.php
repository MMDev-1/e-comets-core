<?php
namespace App\Http\Controllers\Dashboard;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
class PromoBannerController extends Controller {
    private function store(Request $r) { return $r->user()->stores()->firstOrFail(); }
    public function index(Request $r): JsonResponse { return response()->json($this->store($r)->promoBanners()->orderBy('sort_order')->get()); }
    public function create(Request $r): JsonResponse {
        $v = $r->validate(['title'=>'required|string','subtitle'=>'nullable|string','image_url'=>'nullable|string','link_url'=>'nullable|string','link_text'=>'nullable|string','background_color'=>'nullable|string','text_color'=>'nullable|string','is_active'=>'nullable|boolean','sort_order'=>'nullable|integer','starts_at'=>'nullable|date','ends_at'=>'nullable|date']);
        return response()->json($this->store($r)->promoBanners()->create($v), 201);
    }
    public function update(Request $r, string $id): JsonResponse {
        $b = $this->store($r)->promoBanners()->findOrFail($id);
        $b->update($r->validate(['title'=>'sometimes|string','subtitle'=>'nullable|string','image_url'=>'nullable|string','is_active'=>'nullable|boolean','sort_order'=>'nullable|integer']));
        return response()->json($b->fresh());
    }
    public function destroy(Request $r, string $id): JsonResponse { $this->store($r)->promoBanners()->findOrFail($id)->delete(); return response()->json(['message'=>'Deleted.']); }
}
