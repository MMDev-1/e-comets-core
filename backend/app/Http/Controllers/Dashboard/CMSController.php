<?php
namespace App\Http\Controllers\Dashboard;
use App\Http\Controllers\Controller;
use App\Models\CmsPage;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;
class CMSController extends Controller {
    private function store(Request $r) { return $r->user()->stores()->firstOrFail(); }
    public function index(Request $r): JsonResponse { return response()->json($this->store($r)->cmsPages()->orderBy('sort_order')->get()); }
    public function create(Request $r): JsonResponse {
        $s = $this->store($r);
        $v = $r->validate(['title'=>'required|string','content'=>'nullable|string','meta_title'=>'nullable|string','meta_description'=>'nullable|string','is_published'=>'nullable|boolean','show_in_footer'=>'nullable|boolean','footer_section'=>'nullable|string','sort_order'=>'nullable|integer']);
        $v['slug'] = Str::slug($v['title']);
        return response()->json($s->cmsPages()->create($v), 201);
    }
    public function update(Request $r, string $id): JsonResponse {
        $p = $this->store($r)->cmsPages()->findOrFail($id);
        $p->update($r->validate(['title'=>'sometimes|string','content'=>'nullable|string','is_published'=>'nullable|boolean','show_in_footer'=>'nullable|boolean','footer_section'=>'nullable|string','sort_order'=>'nullable|integer']));
        return response()->json($p->fresh());
    }
    public function destroy(Request $r, string $id): JsonResponse { $this->store($r)->cmsPages()->findOrFail($id)->delete(); return response()->json(['message'=>'Page deleted.']); }
}
