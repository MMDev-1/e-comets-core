// Industry-specific layout configurations for storefront themes
// Each industry has optimized default sections and settings

import { SectionConfig, SectionType, BusinessTheme, createDefaultSection } from './themeBuilder';

export interface IndustryLayoutConfig {
  themeId: BusinessTheme;
  name: string;
  description: string;
  homepage: {
    sections: Array<{
      type: SectionType;
      enabled: boolean;
      settings?: Record<string, unknown>;
    }>;
  };
  product: {
    sections: Array<{
      type: SectionType;
      enabled: boolean;
      settings?: Record<string, unknown>;
    }>;
  };
  collection: {
    sections: Array<{
      type: SectionType;
      enabled: boolean;
      settings?: Record<string, unknown>;
    }>;
  };
}

// Fashion & Apparel - Clean, editorial, image-focused
export const fashionLayout: IndustryLayoutConfig = {
  themeId: 'fashion',
  name: 'Fashion & Apparel',
  description: 'Clean, premium design with strong imagery and elegant typography',
  homepage: {
    sections: [
      { type: 'hero', enabled: true, settings: { height: 'full', overlayOpacity: 20, textAlign: 'center' } },
      { type: 'category-grid', enabled: true, settings: { title: 'Shop by Collection', columns: 3, layout: 'masonry' } },
      { type: 'featured-products', enabled: true, settings: { title: 'New Arrivals', columns: 4, limit: 8 } },
      { type: 'promo-banner', enabled: true, settings: { height: 'medium' } },
      { type: 'product-carousel', enabled: true, settings: { title: 'Trending Now', autoPlay: true } },
      { type: 'instagram-feed', enabled: true, settings: { title: 'Shop The Look', columns: 6 } },
      { type: 'newsletter', enabled: true, settings: { title: 'Join Our Community' } },
    ],
  },
  product: {
    sections: [
      { type: 'related-products', enabled: true, settings: { title: 'Complete The Look', limit: 4 } },
      { type: 'upsells', enabled: true, settings: { title: 'You May Also Like' } },
    ],
  },
  collection: {
    sections: [
      { type: 'promo-banner', enabled: false },
    ],
  },
};

// Electronics & Gadgets - Tech-focused, specs-heavy, comparison-ready
export const electronicsLayout: IndustryLayoutConfig = {
  themeId: 'electronics',
  name: 'Electronics & Gadgets',
  description: 'Modern, tech-focused design with specs and comparison features',
  homepage: {
    sections: [
      { type: 'hero', enabled: true, settings: { height: 'large', overlayOpacity: 40 } },
      { type: 'flash-deals', enabled: true, settings: { title: 'Today\'s Deals', subtitle: 'Limited time offers on top tech' } },
      { type: 'category-carousel', enabled: true, settings: { title: 'Shop by Category' } },
      { type: 'featured-products', enabled: true, settings: { title: 'Best Sellers', columns: 4, limit: 8 } },
      { type: 'promo-banners-grid', enabled: true, settings: { columns: 3 } },
      { type: 'product-carousel', enabled: true, settings: { title: 'New Arrivals' } },
      { type: 'trust-badges', enabled: true, settings: { layout: 'grid', columns: 4 } },
      { type: 'newsletter', enabled: true, settings: { title: 'Get Tech Updates' } },
    ],
  },
  product: {
    sections: [
      { type: 'related-products', enabled: true, settings: { title: 'Compare Similar Products', limit: 4 } },
      { type: 'upsells', enabled: true, settings: { title: 'Frequently Bought Together' } },
    ],
  },
  collection: {
    sections: [
      { type: 'promo-banner', enabled: true },
      { type: 'trust-badges', enabled: true },
    ],
  },
};

// Beauty & Cosmetics - Luxurious, feminine, soft colors
export const beautyLayout: IndustryLayoutConfig = {
  themeId: 'beauty',
  name: 'Beauty & Cosmetics',
  description: 'Luxurious, feminine design with soft colors and elegant touches',
  homepage: {
    sections: [
      { type: 'hero', enabled: true, settings: { height: 'large', overlayOpacity: 15 } },
      { type: 'category-grid', enabled: true, settings: { title: 'Shop by Concern', columns: 4 } },
      { type: 'featured-products', enabled: true, settings: { title: 'Bestsellers', columns: 4, limit: 8 } },
      { type: 'video-embed', enabled: true, settings: { title: 'How To Apply', aspectRatio: '16:9' } },
      { type: 'product-carousel', enabled: true, settings: { title: 'New In' } },
      { type: 'testimonials', enabled: true, settings: { title: 'What Our Customers Say' } },
      { type: 'instagram-feed', enabled: true, settings: { title: '#BeautyRoutine', columns: 6 } },
      { type: 'newsletter', enabled: true, settings: { title: 'Beauty Tips & Offers' } },
    ],
  },
  product: {
    sections: [
      { type: 'related-products', enabled: true, settings: { title: 'Complete Your Routine', limit: 4 } },
      { type: 'testimonials', enabled: true, settings: { title: 'Customer Reviews' } },
    ],
  },
  collection: {
    sections: [
      { type: 'promo-banner', enabled: false },
    ],
  },
};

// Grocery & Daily Needs - Fresh, organic feel, easy navigation
export const groceryLayout: IndustryLayoutConfig = {
  themeId: 'grocery',
  name: 'Grocery & Daily Needs',
  description: 'Fresh, organic feel with warm colors and easy navigation',
  homepage: {
    sections: [
      { type: 'marquee-banner', enabled: true, settings: { text: 'Free Delivery on Orders Over $50 • Fresh Produce Daily • Same Day Delivery' } },
      { type: 'hero', enabled: true, settings: { height: 'medium', overlayOpacity: 30 } },
      { type: 'category-carousel', enabled: true, settings: { title: 'Shop by Aisle' } },
      { type: 'flash-deals', enabled: true, settings: { title: 'Daily Deals', subtitle: 'Fresh picks at special prices' } },
      { type: 'featured-products', enabled: true, settings: { title: 'Weekly Specials', columns: 5, limit: 10 } },
      { type: 'promo-banners-grid', enabled: true, settings: { columns: 2 } },
      { type: 'product-grid', enabled: true, settings: { title: 'Popular Items', columns: 5, limit: 15 } },
      { type: 'trust-badges', enabled: true },
      { type: 'newsletter', enabled: true, settings: { title: 'Get Weekly Deals' } },
    ],
  },
  product: {
    sections: [
      { type: 'related-products', enabled: true, settings: { title: 'Frequently Bought Together', limit: 6 } },
    ],
  },
  collection: {
    sections: [
      { type: 'promo-banner', enabled: true },
    ],
  },
};

// Home & Furniture - Scandinavian, lifestyle imagery
export const homeLayout: IndustryLayoutConfig = {
  themeId: 'home',
  name: 'Home & Furniture',
  description: 'Scandinavian-inspired minimal design with focus on lifestyle imagery',
  homepage: {
    sections: [
      { type: 'hero', enabled: true, settings: { height: 'full', overlayOpacity: 10, textAlign: 'left' } },
      { type: 'category-grid', enabled: true, settings: { title: 'Shop by Room', columns: 3, layout: 'masonry' } },
      { type: 'featured-products', enabled: true, settings: { title: 'Featured Pieces', columns: 3, limit: 6 } },
      { type: 'image-gallery', enabled: true, settings: { title: 'Inspiration', columns: 3 } },
      { type: 'promo-banner', enabled: true, settings: { height: 'large' } },
      { type: 'product-carousel', enabled: true, settings: { title: 'New Collection' } },
      { type: 'testimonials', enabled: true },
      { type: 'newsletter', enabled: true, settings: { title: 'Interior Inspiration' } },
    ],
  },
  product: {
    sections: [
      { type: 'related-products', enabled: true, settings: { title: 'Complete The Room', limit: 4 } },
      { type: 'image-gallery', enabled: true, settings: { title: 'In Your Home' } },
    ],
  },
  collection: {
    sections: [
      { type: 'promo-banner', enabled: false },
    ],
  },
};

// Jewelry & Luxury - Dark elegance, gold accents
export const jewelryLayout: IndustryLayoutConfig = {
  themeId: 'jewelry',
  name: 'Jewelry & Luxury',
  description: 'Ultra-premium design with dark elegance and gold accents',
  homepage: {
    sections: [
      { type: 'hero', enabled: true, settings: { height: 'full', overlayOpacity: 40 } },
      { type: 'featured-products', enabled: true, settings: { title: 'Signature Collection', columns: 3, limit: 6 } },
      { type: 'video-embed', enabled: true, settings: { title: 'Craftsmanship', aspectRatio: '21:9' } },
      { type: 'category-grid', enabled: true, settings: { title: 'Collections', columns: 3 } },
      { type: 'promo-banner', enabled: true },
      { type: 'product-carousel', enabled: true, settings: { title: 'New Arrivals' } },
      { type: 'testimonials', enabled: true, settings: { title: 'Client Stories' } },
      { type: 'newsletter', enabled: true, settings: { title: 'Exclusive Access' } },
    ],
  },
  product: {
    sections: [
      { type: 'related-products', enabled: true, settings: { title: 'Complete The Set', limit: 3 } },
    ],
  },
  collection: {
    sections: [
      { type: 'promo-banner', enabled: false },
    ],
  },
};

// General / Multi-Category - Versatile, conversion-focused
export const generalLayout: IndustryLayoutConfig = {
  themeId: 'general',
  name: 'General Store',
  description: 'Versatile, conversion-focused design for multi-category stores',
  homepage: {
    sections: [
      { type: 'marquee-banner', enabled: true, settings: { text: 'Free Shipping on Orders Over $75 • Easy Returns • 24/7 Support' } },
      { type: 'hero', enabled: true, settings: { height: 'large', overlayOpacity: 40 } },
      { type: 'category-carousel', enabled: true, settings: { title: 'Shop by Department' } },
      { type: 'flash-deals', enabled: true, settings: { title: 'Today\'s Deals' } },
      { type: 'featured-products', enabled: true, settings: { title: 'Top Picks', columns: 4, limit: 8 } },
      { type: 'promo-banners-grid', enabled: true, settings: { columns: 3 } },
      { type: 'product-carousel', enabled: true, settings: { title: 'Trending' } },
      { type: 'testimonials', enabled: true },
      { type: 'trust-badges', enabled: true },
      { type: 'newsletter', enabled: true, settings: { title: 'Stay Updated' } },
    ],
  },
  product: {
    sections: [
      { type: 'related-products', enabled: true, settings: { title: 'Related Products', limit: 4 } },
      { type: 'upsells', enabled: true, settings: { title: 'You May Also Like' } },
    ],
  },
  collection: {
    sections: [
      { type: 'promo-banner', enabled: true },
      { type: 'trust-badges', enabled: true },
    ],
  },
};

// Map themes to their layouts
export const industryLayouts: Record<BusinessTheme, IndustryLayoutConfig> = {
  fashion: fashionLayout,
  electronics: electronicsLayout,
  beauty: beautyLayout,
  grocery: groceryLayout,
  home: homeLayout,
  jewelry: jewelryLayout,
  general: generalLayout,
};

// Generate SectionConfig array from IndustryLayoutConfig
export function generateSectionsFromLayout(
  layoutSections: Array<{ type: SectionType; enabled: boolean; settings?: Record<string, unknown> }>
): SectionConfig[] {
  return layoutSections.map((section, index) => {
    const baseSection = createDefaultSection(section.type, index);
    return {
      ...baseSection,
      enabled: section.enabled,
      settings: {
        ...baseSection.settings,
        ...section.settings,
      },
    };
  });
}

// Get industry-specific layout for a theme
export function getIndustryLayout(themeId: BusinessTheme): IndustryLayoutConfig {
  return industryLayouts[themeId] || generalLayout;
}
