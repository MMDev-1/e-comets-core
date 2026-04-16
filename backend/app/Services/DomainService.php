<?php

namespace App\Services;

use App\Models\Store;
use App\Models\StoreDomain;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class DomainService
{
    private string $apiToken;
    private string $zoneId;

    public function __construct()
    {
        $this->apiToken = config('services.cloudflare.api_token', env('CLOUDFLARE_API_TOKEN', ''));
        $this->zoneId   = config('services.cloudflare.zone_id', env('CLOUDFLARE_ZONE_ID', ''));
    }

    /**
     * Add a custom hostname to Cloudflare SSL for SaaS.
     */
    public function addCustomHostname(string $storeId, string $domain): array
    {
        $store = Store::findOrFail($storeId);

        // Create or update domain record
        $domainRecord = StoreDomain::updateOrCreate(
            ['store_id' => $storeId],
            ['domain' => $domain, 'status' => 'pending', 'ssl_provisioned' => false]
        );

        // Call Cloudflare API if configured
        if ($this->apiToken && $this->zoneId) {
            try {
                $response = Http::withToken($this->apiToken)
                    ->post("https://api.cloudflare.com/client/v4/zones/{$this->zoneId}/custom_hostnames", [
                        'hostname' => $domain,
                        'ssl'      => ['method' => 'txt', 'type' => 'dv'],
                    ]);

                if ($response->successful()) {
                    $data = $response->json();
                    $result = $data['result'] ?? [];

                    $domainRecord->update([
                        'cloudflare_hostname_id'   => $result['id'] ?? null,
                        'ssl_status'               => $result['ssl']['status'] ?? 'pending',
                        'verification_txt_name'    => $result['ssl']['validation_records'][0]['txt_name'] ?? null,
                        'verification_txt_value'   => $result['ssl']['validation_records'][0]['txt_value'] ?? null,
                    ]);
                }
            } catch (\Throwable $e) {
                Log::error('Cloudflare hostname creation failed', ['error' => $e->getMessage()]);
            }
        }

        // Update store custom domain
        $store->update(['custom_domain' => $domain]);

        return [
            'domain'        => $domainRecord,
            'instructions'  => [
                'cname_name'  => $domain,
                'cname_value' => 'proxy.e-comets.com',
                'message'     => 'Add a CNAME record pointing your domain to proxy.e-comets.com',
            ],
        ];
    }

    /**
     * Verify domain ownership by checking Cloudflare status.
     */
    public function verifyDomain(string $storeId): array
    {
        $store  = Store::findOrFail($storeId);
        $domain = $store->domain;

        if (!$domain) {
            return ['verified' => false, 'message' => 'No domain configured.'];
        }

        if ($this->apiToken && $this->zoneId && $domain->cloudflare_hostname_id) {
            try {
                $response = Http::withToken($this->apiToken)
                    ->get("https://api.cloudflare.com/client/v4/zones/{$this->zoneId}/custom_hostnames/{$domain->cloudflare_hostname_id}");

                if ($response->successful()) {
                    $result    = $response->json()['result'] ?? [];
                    $isActive  = ($result['status'] ?? '') === 'active';
                    $sslActive = ($result['ssl']['status'] ?? '') === 'active';

                    $domain->update([
                        'status'          => $isActive ? 'active' : 'pending',
                        'ssl_provisioned' => $sslActive,
                        'ssl_status'      => $result['ssl']['status'] ?? null,
                        'verified_at'     => $isActive && !$domain->verified_at ? now() : $domain->verified_at,
                    ]);

                    if ($isActive) {
                        $store->update(['domain_verified' => true]);
                    }

                    return [
                        'verified'       => $isActive,
                        'ssl_active'     => $sslActive,
                        'domain'         => $domain->fresh(),
                    ];
                }
            } catch (\Throwable $e) {
                Log::error('Cloudflare domain verification failed', ['error' => $e->getMessage()]);
            }
        }

        return ['verified' => false, 'domain' => $domain, 'message' => 'Cloudflare not configured.'];
    }
}
