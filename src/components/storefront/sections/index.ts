// Storefront Sections - Clean Exports
// Primary section renderer + common sections

// Main section renderer (THE primary renderer for all storefronts)
export { SectionRenderer } from './SectionRenderer';

// Hero component
export { ThemeHeroSection, type HeroSlide } from './ThemeHeroSection';

// Common section components
export * from './common';

// Re-export card types from the card system for convenience
export { 
  ThemeProductCard, 
  ThemeCategoryCard,
  type ProductCardData, 
  type CategoryCardData 
} from '@/components/storefront/cards';

// Legacy alias for backwards compatibility
export { SectionRenderer as UnifiedSectionRenderer } from './SectionRenderer';
