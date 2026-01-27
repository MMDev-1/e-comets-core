// Storefront Sections - Clean Exports
// Primary renderer + supporting components

// Main section renderer
export { SectionRenderer } from './SectionRenderer';

// Hero component
export { ThemeHeroSection, type HeroSlide } from './ThemeHeroSection';

// Common section components
export * from './common';

// Legacy exports for backwards compatibility
// These re-export from the new card system
export { ThemeProductCard as CategoryProductCard, type ProductCardData } from '@/components/storefront/cards';
export { ThemeCategoryCard as CategoryCard, type CategoryCardData } from '@/components/storefront/cards';

// Keep UnifiedSectionRenderer as alias for backwards compatibility
export { SectionRenderer as UnifiedSectionRenderer } from './SectionRenderer';
export { ThemeHeroSection as UnifiedHeroSection } from './ThemeHeroSection';
