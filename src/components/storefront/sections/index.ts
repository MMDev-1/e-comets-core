// Unified Storefront Sections - Production Component Exports
// All sections are theme-aware and use CSS tokens

// Core section renderer
export { UnifiedSectionRenderer } from './UnifiedSectionRenderer';

// Category-specific components (purpose-built per theme)
export { CategoryProductCard, type ProductData } from './CategoryProductCard';
export { CategoryCard, type CategoryData } from './CategoryCard';

// Legacy unified components (backwards compatibility)
export { UnifiedProductCard } from './UnifiedProductCard';
export { UnifiedCategoryCard } from './UnifiedCategoryCard';
export { UnifiedHeroSection, type HeroSlide } from './UnifiedHeroSection';
