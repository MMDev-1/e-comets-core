<?php

namespace App\Services\Integrations;

use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use RuntimeException;

/**
 * Minimal Shopify Admin REST client (legacy shopify-sync Edge parity).
 */
final class ShopifyAdminClient
{
    public function normalizeShopDomain(string $raw): string
    {
        $d = strtolower(trim($raw));
        $d = preg_replace('#^https?://#', '', $d) ?? '';
        $d = rtrim($d, '/');
        $d = preg_replace('/\.myshopify\.com$/', '', $d) ?? '';

        return $d.'.myshopify.com';
    }

    /**
     * @return array{name: string, email: string, domain: string|null, myshopify_domain: string|null, currency: string|null, product_count: int}
     */
    public function verifyShop(string $shopDomain, string $accessToken): array
    {
        $res = $this->get($shopDomain, $accessToken, 'shop.json');
        if (! $res->successful()) {
            throw new RuntimeException('Invalid credentials or store not found.');
        }

        /** @var array{shop?: array<string, mixed>} $json */
        $json = $res->json();
        $shop = $json['shop'] ?? null;
        if (! is_array($shop)) {
            throw new RuntimeException('Unexpected Shopify response.');
        }

        return [
            'name' => (string) ($shop['name'] ?? ''),
            'email' => (string) ($shop['email'] ?? ''),
            'domain' => isset($shop['domain']) ? (string) $shop['domain'] : null,
            'myshopify_domain' => isset($shop['myshopify_domain']) ? (string) $shop['myshopify_domain'] : null,
            'currency' => isset($shop['currency']) ? (string) $shop['currency'] : null,
            'product_count' => (int) ($shop['product_count'] ?? 0),
        ];
    }

    /**
     * @return \Generator<int, array<string, mixed>>
     */
    public function iterateProducts(string $shopDomain, string $accessToken): \Generator
    {
        $version = (string) config('services.shopify.api_version');
        $url = "https://{$shopDomain}/admin/api/{$version}/products.json?limit=250";

        while ($url !== null) {
            $res = Http::timeout(120)
                ->withHeaders([
                    'X-Shopify-Access-Token' => $accessToken,
                    'Content-Type' => 'application/json',
                ])
                ->get($url);

            if (! $res->successful()) {
                throw new RuntimeException('Failed to fetch products from Shopify.');
            }

            /** @var array{products?: list<array<string, mixed>>} $json */
            $json = $res->json();
            $products = $json['products'] ?? [];
            foreach ($products as $product) {
                yield $product;
            }

            $url = $this->parseNextLink($res->header('Link'));
        }
    }

    public function get(string $shopDomain, string $accessToken, string $path): Response
    {
        $version = (string) config('services.shopify.api_version');

        return Http::timeout(60)
            ->withHeaders([
                'X-Shopify-Access-Token' => $accessToken,
                'Content-Type' => 'application/json',
            ])
            ->get("https://{$shopDomain}/admin/api/{$version}/{$path}");
    }

    private function parseNextLink(?string $linkHeader): ?string
    {
        if ($linkHeader === null || $linkHeader === '') {
            return null;
        }

        return preg_match('/<([^>]+)>;\s*rel="next"/', $linkHeader, $m) === 1 ? $m[1] : null;
    }
}
