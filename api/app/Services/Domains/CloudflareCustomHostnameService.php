<?php

namespace App\Services\Domains;

use Illuminate\Support\Facades\Http;
use RuntimeException;

/**
 * Cloudflare zone Custom Hostnames API — mirrors manage-custom-hostname Edge function.
 */
final class CloudflareCustomHostnameService
{
    public function isConfigured(): bool
    {
        return filled(config('custom_domains.cloudflare_zone_id'))
            && filled(config('custom_domains.cloudflare_api_token'));
    }

    /**
     * @return array<string, mixed> Normalized hostname payload (id, hostname, status, ssl, ownership_verification, …)
     */
    public function createOrFetchHostname(string $cleanHostname): array
    {
        $zoneId = (string) config('custom_domains.cloudflare_zone_id');
        $token = (string) config('custom_domains.cloudflare_api_token');
        $fallback = (string) config('custom_domains.fallback_origin_hostname');

        $create = Http::timeout(30)
            ->withToken($token)
            ->acceptJson()
            ->post("https://api.cloudflare.com/client/v4/zones/{$zoneId}/custom_hostnames", [
                'hostname' => $cleanHostname,
                'custom_origin_server' => $fallback,
                'ssl' => [
                    'method' => 'txt',
                    'type' => 'dv',
                    'settings' => [
                        'min_tls_version' => '1.2',
                        'http2' => 'on',
                    ],
                    'bundle_method' => 'ubiquitous',
                    'wildcard' => false,
                ],
            ]);

        $createJson = $create->json();
        if (($createJson['success'] ?? false) === true) {
            /** @var array<string, mixed> */
            return $createJson['result'];
        }

        $firstError = $createJson['errors'][0] ?? null;
        $code = $firstError['code'] ?? null;
        if ($code === 1406) {
            $listed = $this->listHostname($cleanHostname);
            if ($listed !== null) {
                return $listed;
            }
        }

        $message = $firstError['message'] ?? 'Cloudflare custom hostname request failed';

        throw new RuntimeException($message);
    }

    /**
     * @return array{success: bool, result: array<string, mixed>|null, errors: list<array<string, mixed>>}
     */
    public function fetchHostnameDetail(string $hostnameId): array
    {
        $zoneId = (string) config('custom_domains.cloudflare_zone_id');
        $token = (string) config('custom_domains.cloudflare_api_token');

        $res = Http::timeout(30)
            ->withToken($token)
            ->acceptJson()
            ->get("https://api.cloudflare.com/client/v4/zones/{$zoneId}/custom_hostnames/{$hostnameId}");

        /** @var array<string, mixed> $json */
        $json = $res->json() ?? [];
        $success = ($json['success'] ?? false) === true;
        $result = $json['result'] ?? null;
        /** @var list<array<string, mixed>> $errors */
        $errors = is_array($json['errors'] ?? null) ? $json['errors'] : [];

        return [
            'success' => $success,
            'result' => is_array($result) ? $result : null,
            'errors' => $errors,
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    public function getHostname(string $hostnameId): ?array
    {
        $detail = $this->fetchHostnameDetail($hostnameId);

        return $detail['success'] ? $detail['result'] : null;
    }

    /**
     * Cloudflare error code 1436: hostname not found.
     */
    public function isHostnameMissingError(?array $error): bool
    {
        return ($error['code'] ?? null) === 1436;
    }

    public function ensureFallbackOrigin(string $hostnameId): void
    {
        $fallback = (string) config('custom_domains.fallback_origin_hostname');
        $current = $this->getHostname($hostnameId);
        if ($current === null) {
            return;
        }
        if (($current['custom_origin_server'] ?? null) === $fallback) {
            return;
        }

        $zoneId = (string) config('custom_domains.cloudflare_zone_id');
        $token = (string) config('custom_domains.cloudflare_api_token');

        Http::timeout(30)
            ->withToken($token)
            ->acceptJson()
            ->patch("https://api.cloudflare.com/client/v4/zones/{$zoneId}/custom_hostnames/{$hostnameId}", [
                'custom_origin_server' => $fallback,
            ]);
    }

    public function deleteHostname(string $hostnameId): void
    {
        $zoneId = (string) config('custom_domains.cloudflare_zone_id');
        $token = (string) config('custom_domains.cloudflare_api_token');

        Http::timeout(30)
            ->withToken($token)
            ->acceptJson()
            ->delete("https://api.cloudflare.com/client/v4/zones/{$zoneId}/custom_hostnames/{$hostnameId}");
    }

    /**
     * @return array<string, mixed>|null
     */
    private function listHostname(string $cleanHostname): ?array
    {
        $zoneId = (string) config('custom_domains.cloudflare_zone_id');
        $token = (string) config('custom_domains.cloudflare_api_token');

        $res = Http::timeout(30)
            ->withToken($token)
            ->acceptJson()
            ->get("https://api.cloudflare.com/client/v4/zones/{$zoneId}/custom_hostnames", [
                'hostname' => $cleanHostname,
            ]);

        $json = $res->json();
        if (($json['success'] ?? false) !== true) {
            return null;
        }

        $first = $json['result'][0] ?? null;

        return is_array($first) ? $first : null;
    }
}
