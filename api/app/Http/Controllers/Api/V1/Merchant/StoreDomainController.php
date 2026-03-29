<?php

namespace App\Http\Controllers\Api\V1\Merchant;

use App\Http\Controllers\Controller;
use App\Http\Requests\Merchant\RegisterStoreDomainRequest;
use App\Http\Resources\StoreDomainResource;
use App\Models\Store;
use App\Services\Domains\CloudflareCustomHostnameService;
use App\Services\Domains\StoreDomainProvisioner;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StoreDomainController extends Controller
{
    public function __construct(
        private readonly StoreDomainProvisioner $provisioner,
        private readonly CloudflareCustomHostnameService $cloudflare,
    ) {}

    public function show(Request $request, Store $store): JsonResponse
    {
        $this->authorize('update', $store);
        $store->load('domain');

        return response()->json([
            'data' => $store->domain ? StoreDomainResource::make($store->domain) : null,
            'meta' => [
                'store_custom_domain' => $store->custom_domain,
                'store_domain_verified' => (bool) $store->domain_verified,
                'store_redirect_to_custom_domain' => (bool) $store->redirect_to_custom_domain,
                'cloudflare_configured' => $this->cloudflare->isConfigured(),
                'expected_a_record_ip' => config('custom_domains.expected_a_record_ip'),
                'fallback_origin_hostname' => config('custom_domains.fallback_origin_hostname'),
            ],
        ]);
    }

    public function store(RegisterStoreDomainRequest $request, Store $store): JsonResponse
    {
        $this->authorize('update', $store);

        $useCloudflare = $request->has('use_cloudflare')
            ? $request->boolean('use_cloudflare')
            : $this->cloudflare->isConfigured();

        ['domain' => $domain, 'payload' => $payload] = $this->provisioner->register(
            $store,
            $request->validated('hostname'),
            $useCloudflare,
        );

        return response()->json([
            'data' => StoreDomainResource::make($domain),
            'registration' => $payload,
        ], 201);
    }

    public function verifyDns(Request $request, Store $store): JsonResponse
    {
        $this->authorize('update', $store);
        $result = $this->provisioner->verifyDns($store);

        return response()->json($result);
    }

    public function refreshCloudflare(Request $request, Store $store): JsonResponse
    {
        $this->authorize('update', $store);
        $result = $this->provisioner->refreshCloudflare($store);

        return response()->json($result);
    }

    public function destroy(Request $request, Store $store): JsonResponse
    {
        $this->authorize('update', $store);
        $this->provisioner->remove($store);

        return response()->json(['ok' => true]);
    }
}
