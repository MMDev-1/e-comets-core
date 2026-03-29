<?php

namespace App\Services\Domains;

use App\Models\Store;
use App\Models\StoreDomain;
use App\Services\Billing\PlanLimitsService;
use Illuminate\Support\Facades\DB;
use RuntimeException;

/**
 * Coordinates custom domain registration, DNS verification, and Cloudflare custom hostnames.
 */
final class StoreDomainProvisioner
{
    public function __construct(
        private readonly PlanLimitsService $planLimits,
        private readonly DomainDnsLookupService $dns,
        private readonly CloudflareCustomHostnameService $cloudflare,
    ) {}

    public function assertCustomDomainAllowed(Store $store): void
    {
        $limits = $this->planLimits->forPlan($store->subscription_plan);
        if (! $limits['custom_domain']) {
            abort(403, 'Custom domains require a Grow or higher plan.');
        }
    }

    public function normalizeHostname(string $raw): string
    {
        $h = strtolower(trim($raw));
        $h = preg_replace('#^https?://#i', '', $h) ?? '';
        $h = preg_replace('#/.*$#', '', $h) ?? '';

        return rtrim($h, '.');
    }

    /**
     * @return array{domain: StoreDomain, payload: array<string, mixed>}
     */
    public function register(Store $store, string $hostname, bool $useCloudflare): array
    {
        $this->assertCustomDomainAllowed($store);
        $clean = $this->normalizeHostname($hostname);
        if ($clean === '') {
            abort(422, 'Hostname is required.');
        }

        if ($useCloudflare) {
            if (! $this->cloudflare->isConfigured()) {
                abort(422, 'Cloudflare custom hostnames are not configured on this server.');
            }

            return $this->registerCloudflare($store, $clean);
        }

        return $this->registerDnsOnly($store, $clean);
    }

    /**
     * @return array{domain: StoreDomain, payload: array<string, mixed>}
     */
    private function registerDnsOnly(Store $store, string $cleanHostname): array
    {
        $token = bin2hex(random_bytes(16));
        $expectedIp = (string) config('custom_domains.expected_a_record_ip');

        return DB::transaction(function () use ($store, $cleanHostname, $token, $expectedIp): array {
            $existing = StoreDomain::query()->where('store_id', $store->id)->first();
            if ($existing?->cloudflare_hostname_id && $this->cloudflare->isConfigured()) {
                try {
                    $this->cloudflare->deleteHostname($existing->cloudflare_hostname_id);
                } catch (\Throwable) {
                    // Best-effort cleanup when switching from Cloudflare-managed to DNS-only.
                }
            }

            $domain = StoreDomain::query()->updateOrCreate(
                ['store_id' => $store->id],
                [
                    'domain' => $cleanHostname,
                    'status' => 'pending',
                    'cloudflare_hostname_id' => null,
                    'ssl_provisioned' => false,
                    'ssl_status' => null,
                    'verification_txt_name' => '_ecomets-verify',
                    'verification_txt_value' => $token,
                    'verified_at' => null,
                ],
            );

            $store->forceFill([
                'custom_domain' => $cleanHostname,
                'domain_verified' => false,
                'redirect_to_custom_domain' => false,
            ])->save();

            $payload = [
                'mode' => 'dns',
                'domain' => $cleanHostname,
                'verification_token' => $token,
                'instructions' => [
                    'a_record' => [
                        'host' => '@',
                        'value' => $expectedIp,
                        'note' => 'Points your apex domain to the platform edge.',
                    ],
                    'www_record' => [
                        'host' => 'www',
                        'value' => $expectedIp,
                        'note' => 'Optional but recommended: point www to the same IP.',
                    ],
                    'txt_record' => [
                        'host' => '_ecomets-verify',
                        'value' => $token,
                        'note' => 'Proves domain ownership (TXT at _ecomets-verify.'.$cleanHostname.', or root TXT _ecomets-verify='.$token.').',
                    ],
                ],
            ];

            return ['domain' => $domain->fresh(), 'payload' => $payload];
        });
    }

    /**
     * @return array{domain: StoreDomain, payload: array<string, mixed>}
     */
    private function registerCloudflare(Store $store, string $cleanHostname): array
    {
        $prior = StoreDomain::query()->where('store_id', $store->id)->first();
        if ($prior?->cloudflare_hostname_id
            && $prior->domain !== $cleanHostname
            && $this->cloudflare->isConfigured()) {
            try {
                $this->cloudflare->deleteHostname($prior->cloudflare_hostname_id);
            } catch (\Throwable) {
                // Best-effort: continue registering the new hostname.
            }
        }

        try {
            $cf = $this->cloudflare->createOrFetchHostname($cleanHostname);
        } catch (RuntimeException $e) {
            abort(422, $e->getMessage());
        }

        $ownership = is_array($cf['ownership_verification'] ?? null) ? $cf['ownership_verification'] : null;
        $sslRecords = $cf['ssl']['validation_records'][0] ?? null;
        $sslRecords = is_array($sslRecords) ? $sslRecords : null;

        $txtName = $ownership['name'] ?? ($sslRecords['txt_name'] ?? null);
        $txtValue = $ownership['value'] ?? ($sslRecords['txt_value'] ?? null);

        $domainRow = DB::transaction(function () use ($store, $cleanHostname, $cf, $txtName, $txtValue): StoreDomain {
            $domain = StoreDomain::query()->updateOrCreate(
                ['store_id' => $store->id],
                [
                    'domain' => $cleanHostname,
                    'status' => 'pending_verification',
                    'cloudflare_hostname_id' => (string) $cf['id'],
                    'ssl_provisioned' => false,
                    'ssl_status' => is_array($cf['ssl'] ?? null) ? ($cf['ssl']['status'] ?? 'pending_validation') : 'pending_validation',
                    'verification_txt_name' => is_string($txtName) ? $txtName : null,
                    'verification_txt_value' => is_string($txtValue) ? $txtValue : null,
                    'verified_at' => null,
                ],
            );

            $store->forceFill([
                'custom_domain' => $cleanHostname,
                'domain_verified' => false,
                'redirect_to_custom_domain' => false,
            ])->save();

            return $domain;
        });

        $fallback = (string) config('custom_domains.fallback_origin_hostname');

        return [
            'domain' => $domainRow->fresh(),
            'payload' => [
                'mode' => 'cloudflare',
                'hostname' => $cf['hostname'] ?? $cleanHostname,
                'hostname_id' => $cf['id'] ?? null,
                'status' => $cf['status'] ?? null,
                'ssl' => $cf['ssl'] ?? null,
                'ownership_verification' => $ownership,
                'fallback_origin' => $fallback,
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function refreshCloudflare(Store $store): array
    {
        $this->assertCustomDomainAllowed($store);
        $row = $store->domain;
        if (! $row || ! $row->cloudflare_hostname_id) {
            abort(404, 'No Cloudflare custom hostname is registered for this store.');
        }
        if (! $this->cloudflare->isConfigured()) {
            abort(422, 'Cloudflare custom hostnames are not configured on this server.');
        }

        $detail = $this->cloudflare->fetchHostnameDetail($row->cloudflare_hostname_id);
        if (! $detail['success']) {
            $firstErr = $detail['errors'][0] ?? null;
            if (is_array($firstErr) && $this->cloudflare->isHostnameMissingError($firstErr)) {
                $this->clearDomainLocally($store);

                abort(404, 'Domain registration expired or was removed. Register again.');
            }

            abort(422, 'Failed to load hostname status from Cloudflare.');
        }

        $cf = $detail['result'];
        if (! is_array($cf)) {
            abort(422, 'Failed to load hostname status from Cloudflare.');
        }

        $this->cloudflare->ensureFallbackOrigin($row->cloudflare_hostname_id);
        $cf = $this->cloudflare->getHostname($row->cloudflare_hostname_id) ?? $cf;

        $active = ($cf['status'] ?? null) === 'active'
            && is_array($cf['ssl'] ?? null)
            && (($cf['ssl']['status'] ?? null) === 'active');

        $status = $active ? 'verified' : (($cf['status'] ?? null) === 'pending' ? 'pending_verification' : (string) ($cf['status'] ?? 'pending_verification'));
        $sslStatus = is_array($cf['ssl'] ?? null) ? ($cf['ssl']['status'] ?? null) : null;

        $row->forceFill([
            'status' => $status,
            'ssl_status' => $sslStatus,
            'ssl_provisioned' => $sslStatus === 'active',
            'verified_at' => $active ? now() : null,
        ])->save();

        $store->forceFill([
            'domain_verified' => $active,
        ])->save();

        return [
            'verified' => $active,
            'hostname' => $cf['hostname'] ?? $row->domain,
            'status' => $cf['status'] ?? null,
            'ssl' => $cf['ssl'] ?? null,
            'verification_errors' => $cf['verification_errors'] ?? null,
            'ssl_validation_errors' => is_array($cf['ssl'] ?? null) ? ($cf['ssl']['validation_errors'] ?? null) : null,
            'message' => $active
                ? 'Domain verified and SSL active.'
                : 'Verification in progress. Ensure DNS records match Cloudflare instructions.',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function verifyDns(Store $store): array
    {
        $this->assertCustomDomainAllowed($store);
        $row = $store->domain;
        if (! $row) {
            abort(404, 'No domain configuration found for this store.');
        }
        if ($row->cloudflare_hostname_id) {
            abort(422, 'This domain uses Cloudflare SSL provisioning. Use refresh instead of DNS verify.');
        }
        $token = $row->verification_txt_value;
        if (! is_string($token) || $token === '') {
            abort(422, 'No verification token is available. Register the domain again.');
        }

        $expectedIp = (string) config('custom_domains.expected_a_record_ip');
        $checks = $this->dns->verifyTxtAndApexA($row->domain, $token, $expectedIp);
        $verified = $checks['txt_verified'] && $checks['a_verified'];

        $row->forceFill([
            'status' => $verified ? 'verified' : 'pending',
            'verified_at' => $verified ? now() : null,
            'ssl_provisioned' => false,
        ])->save();

        $store->forceFill([
            'custom_domain' => $row->domain,
            'domain_verified' => $verified,
            'redirect_to_custom_domain' => $verified,
        ])->save();

        $issues = [];
        if (! $checks['txt_verified']) {
            $issues[] = 'TXT verification record not found or incorrect.';
        }
        if (! $checks['a_verified']) {
            $issues[] = 'A record is not pointing to '.$expectedIp.' (found: '.(implode(', ', $checks['a_records']) ?: 'none').').';
        }

        return [
            'verified' => $verified,
            'domain' => $row->domain,
            'status' => $verified ? 'verified' : 'pending',
            'checks' => [
                'txt_verified' => $checks['txt_verified'],
                'a_record_valid' => $checks['a_verified'],
                'txt_records_found' => $checks['txt_records'],
                'a_records_found' => $checks['a_records'],
                'expected_ip' => $expectedIp,
            ],
            'message' => $verified
                ? 'Domain verified successfully.'
                : 'DNS verification incomplete: '.implode(' ', $issues).' Propagation can take up to 48 hours.',
        ];
    }

    public function remove(Store $store): void
    {
        $this->assertCustomDomainAllowed($store);
        DB::transaction(function () use ($store): void {
            $row = $store->domain;
            if ($row?->cloudflare_hostname_id && $this->cloudflare->isConfigured()) {
                try {
                    $this->cloudflare->deleteHostname($row->cloudflare_hostname_id);
                } catch (\Throwable) {
                    // Continue with local cleanup.
                }
            }
            if ($row) {
                $row->delete();
            }
            $store->forceFill([
                'custom_domain' => null,
                'domain_verified' => false,
                'redirect_to_custom_domain' => false,
            ])->save();
        });
    }

    private function clearDomainLocally(Store $store): void
    {
        DB::transaction(function () use ($store): void {
            $store->domain?->delete();
            $store->forceFill([
                'custom_domain' => null,
                'domain_verified' => false,
                'redirect_to_custom_domain' => false,
            ])->save();
        });
    }
}
