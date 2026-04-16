<?php
namespace App\Http\Controllers\Dashboard;
use App\Http\Controllers\Controller;
use App\Services\DomainService;
use App\Models\StoreDomain;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
class DomainController extends Controller {
    public function __construct(private DomainService $domainService) {}
    private function store(Request $r) { return $r->user()->stores()->firstOrFail(); }
    public function show(Request $r): JsonResponse { return response()->json($this->store($r)->domain); }
    public function connect(Request $r): JsonResponse {
        $s = $this->store($r);
        $v = $r->validate(['domain'=>'required|string|max:255']);
        $result = $this->domainService->addCustomHostname($s->id, $v['domain']);
        return response()->json($result);
    }
    public function verify(Request $r): JsonResponse {
        $s = $this->store($r);
        $result = $this->domainService->verifyDomain($s->id);
        return response()->json($result);
    }
    public function destroy(Request $r): JsonResponse {
        $s = $this->store($r);
        $s->domain?->delete();
        $s->update(['custom_domain'=>null,'domain_verified'=>false]);
        return response()->json(['message'=>'Domain removed.']);
    }
}
