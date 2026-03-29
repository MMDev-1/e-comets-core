<?php

namespace App\Services\Storefront;

use App\Models\Store;
use App\Support\HomepageDefaultSections;
use App\Support\HomepageSectionType;

final class HomepageSectionsResolver
{
    /**
     * Raw sections persisted by the merchant (empty if never saved).
     *
     * @return list<array<string, mixed>>
     */
    public function forMerchant(Store $store): array
    {
        $raw = $store->settings['homepage_sections'] ?? null;
        if (! is_array($raw)) {
            return [];
        }

        return $this->sanitizeList($raw);
    }

    /**
     * Enabled sections for the public storefront (defaults when nothing saved).
     *
     * @return list<array<string, mixed>>
     */
    public function forPublic(Store $store): array
    {
        $raw = $store->settings['homepage_sections'] ?? null;
        $sections = (is_array($raw) && $raw !== [])
            ? $this->sanitizeList($raw)
            : HomepageDefaultSections::forTheme($store->theme);

        return array_values(array_filter(
            $sections,
            static fn (array $s): bool => ($s['enabled'] ?? true) === true
        ));
    }

    /**
     * @param  list<mixed>  $raw
     * @return list<array<string, mixed>>
     */
    private function sanitizeList(array $raw): array
    {
        $allowed = array_flip(HomepageSectionType::VALUES);
        $out = [];

        foreach ($raw as $row) {
            if (! is_array($row)) {
                continue;
            }
            $type = $row['type'] ?? null;
            if (! is_string($type) || ! isset($allowed[$type])) {
                continue;
            }
            $id = $row['id'] ?? null;
            if (! is_string($id) || $id === '') {
                continue;
            }
            $title = $row['title'] ?? '';
            if (! is_string($title)) {
                $title = '';
            }
            $enabled = $row['enabled'] ?? true;
            if (! is_bool($enabled)) {
                $enabled = (bool) $enabled;
            }
            $settings = $row['settings'] ?? [];
            if (! is_array($settings)) {
                $settings = [];
            }

            $out[] = [
                'id' => mb_substr($id, 0, 64),
                'type' => $type,
                'title' => mb_substr($title, 0, 255),
                'enabled' => $enabled,
                'settings' => $settings,
            ];
        }

        return $out;
    }
}
