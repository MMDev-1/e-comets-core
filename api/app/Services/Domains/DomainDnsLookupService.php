<?php

namespace App\Services\Domains;

use Illuminate\Support\Facades\Http;

/**
 * DNS-over-HTTPS lookups (Cloudflare 1.1.1.1 JSON API) — mirrors verify-domain Edge checks.
 */
final class DomainDnsLookupService
{
    public function lookupTxt(string $fqdn): array
    {
        $data = $this->query($fqdn, 'TXT');
        if ($data === null) {
            return [];
        }

        $records = [];
        foreach ($data['Answer'] ?? [] as $answer) {
            if (($answer['type'] ?? null) === 16) {
                $records[] = str_replace('"', '', (string) ($answer['data'] ?? ''));
            }
        }

        return $records;
    }

    /**
     * @return list<string>
     */
    public function lookupA(string $fqdn): array
    {
        $data = $this->query($fqdn, 'A');
        if ($data === null) {
            return [];
        }

        $records = [];
        foreach ($data['Answer'] ?? [] as $answer) {
            if (($answer['type'] ?? null) === 1) {
                $records[] = (string) ($answer['data'] ?? '');
            }
        }

        return $records;
    }

    /**
     * @return array{txt_verified: bool, a_verified: bool, txt_records: list<string>, a_records: list<string>}
     */
    public function verifyTxtAndApexA(string $cleanDomain, string $expectedToken, string $expectedA): array
    {
        $verifyFqdn = '_ecomets-verify.'.$cleanDomain;
        $txtRecords = $this->lookupTxt($verifyFqdn);

        $txtVerified = $this->tokenMatchesTxtRecords($txtRecords, $expectedToken);

        if (! $txtVerified) {
            $rootTxt = $this->lookupTxt($cleanDomain);
            $txtRecords = array_values(array_unique(array_merge($txtRecords, $rootTxt)));
            foreach ($rootTxt as $txt) {
                if ($txt === '_ecomets-verify='.$expectedToken || str_contains($txt, '_ecomets-verify='.$expectedToken)) {
                    $txtVerified = true;
                    break;
                }
            }
        }

        $aRecords = $this->lookupA($cleanDomain);
        $aVerified = in_array($expectedA, $aRecords, true);

        return [
            'txt_verified' => $txtVerified,
            'a_verified' => $aVerified,
            'txt_records' => $txtRecords,
            'a_records' => $aRecords,
        ];
    }

    /**
     * @param  list<string>  $txtRecords
     */
    private function tokenMatchesTxtRecords(array $txtRecords, string $expectedToken): bool
    {
        foreach ($txtRecords as $txt) {
            if ($txt === $expectedToken
                || $txt === '_ecomets-verify='.$expectedToken
                || str_contains($txt, $expectedToken)) {
                return true;
            }
        }

        return false;
    }

    /**
     * @return array<string, mixed>|null
     */
    private function query(string $name, string $type): ?array
    {
        $endpoint = (string) config('custom_domains.dns_over_https_endpoint');
        $response = Http::timeout(12)
            ->withHeaders(['Accept' => 'application/dns-json'])
            ->get($endpoint, [
                'name' => $name,
                'type' => $type,
            ]);

        if (! $response->successful()) {
            return null;
        }

        /** @var array<string, mixed> */
        return $response->json();
    }
}
