// Business Types Registry
// Central export for all business type configurations

import { BusinessType, BusinessTypeConfig, ThemePresetId, ThemePreset, SectionType, SectionDefinition, SectionInstance } from './types';
import { fashionConfig } from './configs/fashion';
import { beautyConfig } from './configs/beauty';
import { electronicsConfig } from './configs/electronics';
import { foodConfig } from './configs/food';
import { jewelryConfig } from './configs/jewelry';
import { homeConfig } from './configs/home';
import { kidsConfig } from './configs/kids';

// Export all types
export * from './types';

// Export demo data
export { createDemoSections, getDemoStoreData, DEMO_IMAGES, DEMO_CONTENT } from './demo-data';

// Business Type Registry
export const businessTypeRegistry: Record<BusinessType, BusinessTypeConfig> = {
  fashion: fashionConfig,
  beauty: beautyConfig,
  electronics: electronicsConfig,
  food: foodConfig,
  jewelry: jewelryConfig,
  home: homeConfig,
  kids: kidsConfig,
};

// Get all business types
export function getAllBusinessTypes(): BusinessTypeConfig[] {
  return Object.values(businessTypeRegistry);
}

// Get business type by ID
export function getBusinessType(id: BusinessType): BusinessTypeConfig | undefined {
  return businessTypeRegistry[id];
}

// Get sections for a business type
export function getSectionsForBusinessType(businessType: BusinessType): SectionDefinition[] {
  const config = businessTypeRegistry[businessType];
  return config?.sectionLibrary || [];
}

// Get sections by category for a business type
export function getSectionsByCategory(businessType: BusinessType) {
  const sections = getSectionsForBusinessType(businessType);
  const grouped: Record<string, SectionDefinition[]> = {};
  
  sections.forEach(section => {
    if (!grouped[section.category]) {
      grouped[section.category] = [];
    }
    grouped[section.category].push(section);
  });
  
  return grouped;
}

// Get universal sections (available to all business types)
export const universalSections: SectionType[] = [
  'header',
  'footer',
  'announcement-bar',
  'newsletter',
  'trust-badges',
  'hero-banner',
  'hero-carousel',
  'featured-products',
  'product-grid',
  'product-carousel',
  'category-grid',
  'testimonials',
  'rich-text',
  'image-gallery',
  'video-embed',
  'promo-banner',
];

// Create default section instance
export function createSectionInstance(
  type: SectionType,
  businessType: BusinessType,
  order: number
): SectionInstance {
  const sections = getSectionsForBusinessType(businessType);
  const definition = sections.find(s => s.type === type);
  
  return {
    id: `${type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    type,
    enabled: true,
    settings: definition?.defaultSettings || {},
    order,
  };
}

// Create default homepage sections for a business type
export function createDefaultHomepageSections(businessType: BusinessType): SectionInstance[] {
  const defaultSections: Record<BusinessType, SectionType[]> = {
    fashion: ['hero-banner', 'category-grid', 'featured-products', 'lookbook', 'testimonials', 'newsletter', 'trust-badges'],
    beauty: ['hero-banner', 'category-grid', 'featured-products', 'ingredient-spotlight', 'testimonials', 'newsletter', 'trust-badges'],
    electronics: ['hero-banner', 'category-grid', 'featured-products', 'spec-comparison', 'testimonials', 'newsletter', 'trust-badges'],
    food: ['hero-banner', 'menu-showcase', 'chef-pick', 'testimonials', 'reservation-cta', 'newsletter', 'trust-badges'],
    jewelry: ['hero-banner', 'category-grid', 'featured-products', 'materials-story', 'craftsmanship', 'testimonials', 'newsletter', 'trust-badges'],
    home: ['hero-banner', 'category-grid', 'featured-products', 'collection-by-room', 'sustainability', 'testimonials', 'newsletter', 'trust-badges'],
    kids: ['hero-banner', 'age-filter', 'featured-products', 'category-grid', 'safety-badges', 'testimonials', 'newsletter', 'trust-badges'],
  };

  const sectionTypes = defaultSections[businessType] || defaultSections.fashion;
  
  return sectionTypes.map((type, index) => 
    createSectionInstance(type, businessType, index)
  );
}

// Validate if a section is allowed for a business type
export function isSectionAllowedForBusinessType(
  sectionType: SectionType,
  businessType: BusinessType
): boolean {
  if (universalSections.includes(sectionType)) {
    return true;
  }
  
  const sections = getSectionsForBusinessType(businessType);
  return sections.some(s => s.type === sectionType);
}

// Category labels for UI
export const sectionCategoryLabels: Record<string, string> = {
  hero: 'Hero Sections',
  products: 'Product Displays',
  categories: 'Category Navigation',
  'social-proof': 'Social Proof',
  content: 'Content Blocks',
  conversion: 'Conversion Tools',
  utility: 'Trust & Utility',
};

// Category icons for UI
export const sectionCategoryIcons: Record<string, string> = {
  hero: 'Image',
  products: 'ShoppingBag',
  categories: 'Grid3x3',
  'social-proof': 'MessageSquare',
  content: 'FileText',
  conversion: 'Target',
  utility: 'Shield',
};
