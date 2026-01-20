// Unified Section Format
// Bridges ProductionTheme.SectionConfig with V2SectionConfig for storefront rendering

import { SectionConfig, SectionTypeV3 } from './types';

// V2 Section Config (used by storefront renderer)
export interface V2SectionConfig {
  id: string;
  type: string;
  enabled: boolean;
  settings: Record<string, unknown>;
  visibleOnDesktop?: boolean;
  visibleOnMobile?: boolean;
  planRequired?: 'starter' | 'grow' | 'business' | 'enterprise';
}

// Mapping from ProductionTheme section types to V2 component types
const sectionTypeMap: Record<SectionTypeV3, string> = {
  // Layout
  'header': 'v2-header',
  'header-premium': 'v2-premium-header',
  'header-minimal': 'v2-header',
  'footer': 'v2-footer',
  'top-bar': 'v2-top-bar',
  'marquee-bar': 'v2-marquee-bar',
  
  // Hero
  'hero-fullscreen': 'v2-hero-fullscreen',
  'hero-carousel': 'v2-hero-carousel',
  'hero-split': 'v2-hero-split',
  'hero-video': 'v2-hero-fullscreen',
  'hero-minimal': 'v2-hero-carousel',
  
  // Products
  'product-grid': 'v2-product-grid',
  'product-carousel': 'v2-product-carousel',
  'product-featured': 'v2-featured-collection',
  'flash-deals': 'v2-flash-deals',
  'bestsellers': 'v2-product-grid',
  'new-arrivals': 'v2-product-carousel',
  
  // Categories
  'category-grid': 'v2-category-grid',
  'category-carousel': 'v2-category-carousel',
  'category-banner': 'v2-category-grid',
  
  // Content
  'text-block': 'v2-text-block',
  'image-gallery': 'v2-image-gallery',
  'video-embed': 'v2-video-embed',
  'testimonials': 'v2-testimonials',
  'newsletter': 'v2-newsletter',
  'trust-badges': 'v2-trust-badges',
  'promo-banner': 'v2-promo-banner',
  'instagram-feed': 'v2-image-gallery',
  
  // Industry-specific
  'lookbook': 'v2-lookbook-grid',
  'size-guide': 'v2-size-guide',
  'spec-comparison': 'v2-spec-table',
  'tech-specs': 'v2-spec-table',
  'recipe-card': 'v2-recipe-card',
  'menu-showcase': 'v2-product-grid',
  'before-after': 'v2-before-after',
  'ingredient-spotlight': 'v2-text-block',
  'jewelry-showcase': 'v2-jewelry-showcase',
  'craftsmanship': 'v2-image-gallery',
  'room-visualizer': 'v2-room-visualizer',
  'collection-by-room': 'v2-category-grid',
  'age-filter': 'v2-age-filter',
  'gift-guide': 'v2-product-grid',
};

/**
 * Converts a ProductionTheme SectionConfig to V2SectionConfig format
 */
export function convertToV2Section(section: SectionConfig): V2SectionConfig {
  const v2Type = sectionTypeMap[section.type] || `v2-${section.type}`;
  
  return {
    id: section.id,
    type: v2Type,
    enabled: section.enabled,
    settings: section.settings,
    visibleOnDesktop: true,
    visibleOnMobile: true,
  };
}

/**
 * Converts an array of ProductionTheme sections to V2 format
 */
export function convertSectionsToV2(sections: SectionConfig[]): V2SectionConfig[] {
  return sections
    .filter(s => s.enabled)
    .map(convertToV2Section);
}

/**
 * Converts V2SectionConfig back to ProductionTheme SectionConfig
 * (useful for saving from storefront back to theme format)
 */
export function convertFromV2Section(v2Section: V2SectionConfig): SectionConfig {
  // Reverse lookup the type
  let themeType: SectionTypeV3 = 'text-block'; // default fallback
  
  const v2Type = v2Section.type.replace('v2-', '');
  
  // Find matching theme type
  for (const [key, value] of Object.entries(sectionTypeMap)) {
    if (value === v2Section.type || value === `v2-${v2Type}`) {
      themeType = key as SectionTypeV3;
      break;
    }
  }
  
  return {
    id: v2Section.id,
    type: themeType,
    enabled: v2Section.enabled,
    settings: v2Section.settings,
  };
}

/**
 * Creates a unified section config that works with both systems
 */
export function createUnifiedSection(
  type: SectionTypeV3,
  settings: Record<string, unknown> = {},
  enabled: boolean = true
): { theme: SectionConfig; v2: V2SectionConfig } {
  const id = `section-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  const themeSection: SectionConfig = {
    id,
    type,
    enabled,
    settings,
  };
  
  const v2Section = convertToV2Section(themeSection);
  
  return { theme: themeSection, v2: v2Section };
}

/**
 * Storage format for persisting theme config to database
 * This is what gets saved to stores.settings.storeThemeConfig
 */
export interface StoredThemeConfig {
  themeId: string;
  businessType: string;
  customName?: string;
  tokens?: Record<string, unknown>;
  features?: Record<string, unknown>;
  pages: {
    homepage: V2SectionConfig[];
    collection?: V2SectionConfig[];
    product?: V2SectionConfig[];
    cart?: V2SectionConfig[];
    checkout?: V2SectionConfig[];
    account?: V2SectionConfig[];
  };
  updatedAt: string;
}

/**
 * Creates a stored theme config from a ProductionTheme
 */
export function createStoredConfig(
  themeId: string,
  businessType: string,
  pages: Record<string, SectionConfig[]>
): StoredThemeConfig {
  return {
    themeId,
    businessType,
    pages: {
      homepage: convertSectionsToV2(pages.homepage || []),
      collection: pages.collection ? convertSectionsToV2(pages.collection) : undefined,
      product: pages.product ? convertSectionsToV2(pages.product) : undefined,
      cart: pages.cart ? convertSectionsToV2(pages.cart) : undefined,
      checkout: pages.checkout ? convertSectionsToV2(pages.checkout) : undefined,
      account: pages.account ? convertSectionsToV2(pages.account) : undefined,
    },
    updatedAt: new Date().toISOString(),
  };
}

export default {
  convertToV2Section,
  convertSectionsToV2,
  convertFromV2Section,
  createUnifiedSection,
  createStoredConfig,
};
