<?php
namespace App\Http\Controllers\Dashboard;
use App\Http\Controllers\Controller;
use App\Services\AIService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
class AIController extends Controller {
    public function __construct(private AIService $ai) {}
    private function store(Request $r) { return $r->user()->stores()->firstOrFail(); }
    public function generateContent(Request $r): JsonResponse {
        $s = $this->store($r);
        $v = $r->validate(['type'=>'required|string','context'=>'nullable|array']);
        $result = $this->ai->generateContent($s->id, $v['type'], $v['context'] ?? []);
        return response()->json(['content'=>$result]);
    }
    public function generateProductContent(Request $r): JsonResponse {
        $s = $this->store($r);
        $v = $r->validate(['product_name'=>'required|string','product_type'=>'nullable|string']);
        $result = $this->ai->generateProductContent($s->id, $v);
        return response()->json($result);
    }
    public function generateHomepage(Request $r): JsonResponse {
        $s      = $this->store($r);
        $result = $this->ai->generateHomepage($s);
        return response()->json($result);
    }
    public function recommend(Request $r): JsonResponse {
        $s = $this->store($r);
        $v = $r->validate(['product_id'=>'nullable|string','context'=>'nullable|array']);
        $result = $this->ai->recommend($s->id, $v);
        return response()->json(['recommendations'=>$result]);
    }
    public function getUsage(Request $r): JsonResponse {
        $s     = $this->store($r);
        $usage = $s->aiUsage()->where('month_year', now()->format('Y-m'))->first();
        return response()->json($usage ?? ['requests_used'=>0,'requests_limit'=>0]);
    }
}
