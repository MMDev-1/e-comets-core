<?php
namespace App\Http\Controllers\Dashboard;
use App\Http\Controllers\Controller;
use App\Models\UserStoreAccess;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
class StaffController extends Controller {
    private function store(Request $r) { return $r->user()->stores()->firstOrFail(); }
    public function index(Request $r): JsonResponse {
        $s    = $this->store($r);
        $list = UserStoreAccess::where('store_id', $s->id)->with('user:id,name,email,avatar_url')->get();
        return response()->json($list);
    }
    public function invite(Request $r): JsonResponse {
        $s = $this->store($r);
        $v = $r->validate(['user_id'=>'required|integer|exists:users,id','access_level'=>'required|in:view,edit,admin']);
        $access = UserStoreAccess::updateOrCreate(['user_id'=>$v['user_id'],'store_id'=>$s->id], ['access_level'=>$v['access_level'],'granted_by'=>$r->user()->id]);
        return response()->json($access, 201);
    }
    public function destroy(Request $r, string $id): JsonResponse {
        $s = $this->store($r);
        UserStoreAccess::where('id', $id)->where('store_id', $s->id)->delete();
        return response()->json(['message'=>'Staff access removed.']);
    }
}
