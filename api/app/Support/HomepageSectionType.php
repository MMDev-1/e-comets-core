<?php

namespace App\Support;

/**
 * Allowed homepage section `type` values (legacy PageBuilder / pageBuilderConfig).
 */
final class HomepageSectionType
{
    /** @var list<string> */
    public const VALUES = [
        'hero',
        'hero-split',
        'hero-video',
        'hero-slider',
        'category-grid',
        'category-carousel',
        'product-grid',
        'product-carousel',
        'featured-products',
        'trending-products',
        'new-arrivals',
        'banner-full',
        'banner-split',
        'promo-cards',
        'testimonials',
        'reviews-grid',
        'newsletter',
        'trust-badges',
        'instagram-feed',
        'text-block',
        'rich-content',
        'image-gallery',
        'video-showcase',
        'countdown',
        'announcement-bar',
        'brand-logos',
        'before-after',
        'featured-collection',
        'collection-tabs',
        'marquee-banner',
        'faq-accordion',
        'team-members',
        'stats-counter',
        'cta-banner',
        'features-grid',
        'comparison-table',
        'pricing-table',
        'contact-form',
        'map-location',
        'blog-posts',
        'timeline',
        'icon-boxes',
    ];
}
