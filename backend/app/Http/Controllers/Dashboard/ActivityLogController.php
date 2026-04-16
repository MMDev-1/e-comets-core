<?php
namespace App\Http\Controllers\Dashboard;
use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
class ActivityLogController extends Controller {
    public function index(Request $r): JsonResponse {
        $s    = $r->user()->stores()->firstOrFail();
        $logs = ActivityLog::where('store_id', $s->id)->with('actor:id,name,email')->orderBy('created_at','desc')->paginate(50);
        return response()->json($logs);
    }
}
