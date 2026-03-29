<?php

namespace App\Support;

use App\Enums\StoreTheme;

/**
 * Default homepage layouts when the merchant has not saved `settings.homepage_sections`.
 *
 * @return list<array{id: string, type: string, title: string, enabled: bool, settings: array<string, mixed>}>
 */
final class HomepageDefaultSections
{
    public static function forTheme(?StoreTheme $theme): array
    {
        $theme ??= StoreTheme::Fashion;

        $base = self::base();

        return match ($theme) {
            StoreTheme::Fashion => [
                ...array_slice($base, 0, 1),
                self::section('banner-split-1', 'banner-split', 'Split Banner', true, []),
                ...array_slice($base, 1),
                self::section('instagram-1', 'instagram-feed', 'Instagram Feed', true, []),
            ],
            StoreTheme::Cosmetics => [
                ...array_slice($base, 0, 2),
                self::section('before-after-1', 'before-after', 'Before & After', true, []),
                self::section('testimonials-1', 'testimonials', 'Customer Reviews', true, []),
                ...array_slice($base, 2),
            ],
            StoreTheme::Electronics => [
                self::section('countdown-1', 'countdown', 'Flash Sale Countdown', true, [
                    'endDate' => now()->addDays(7)->toIso8601String(),
                ]),
                ...$base,
                self::section('trust-badges-1', 'trust-badges', 'Trust Badges', true, []),
                self::section('brand-logos-1', 'brand-logos', 'Featured Brands', true, []),
            ],
            StoreTheme::Food => [
                ...$base,
                self::section('featured-collection-1', 'featured-collection', 'Featured Collection', true, []),
            ],
            StoreTheme::Health => [
                self::section('hero-video-1', 'hero-video', 'Video Hero', true, []),
                ...array_slice($base, 1),
                self::section('testimonials-1', 'testimonials', 'Customer Stories', true, []),
            ],
            StoreTheme::Home => [
                ...$base,
                self::section('image-gallery-1', 'image-gallery', 'Room Inspiration', true, []),
            ],
            StoreTheme::Toys => [
                self::section('marquee-1', 'marquee-banner', 'Announcement Marquee', true, []),
                ...$base,
            ],
        };
    }

    /**
     * @return list<array{id: string, type: string, title: string, enabled: bool, settings: array<string, mixed>}>
     */
    private static function base(): array
    {
        return [
            self::section('hero-1', 'hero', 'Hero Banner', true, []),
            self::section('categories-1', 'category-grid', 'Shop by Category', true, ['columns' => 4]),
            self::section('products-1', 'product-grid', 'Featured Products', true, ['limit' => 8]),
            self::section('newsletter-1', 'newsletter', 'Newsletter Signup', true, []),
        ];
    }

    /**
     * @param  array<string, mixed>  $settings
     * @return array{id: string, type: string, title: string, enabled: bool, settings: array<string, mixed>}
     */
    private static function section(string $id, string $type, string $title, bool $enabled, array $settings): array
    {
        return [
            'id' => $id,
            'type' => $type,
            'title' => $title,
            'enabled' => $enabled,
            'settings' => $settings,
        ];
    }
}
