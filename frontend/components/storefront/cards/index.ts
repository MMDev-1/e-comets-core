// Storefront Cards Index
// Clean exports for theme-aware card components

// Theme-aware selectors (use these in most cases)
export { ThemeProductCard, type ProductCardData, type ProductCardProps } from './ThemeProductCard';
export { ThemeCategoryCard, type CategoryCardData, type CategoryCardProps } from './ThemeCategoryCard';

// Types
export * from './types';

// Individual product cards (for direct access if needed)
export {
  FashionProductCard,
  ElectronicsProductCard,
  CosmeticsProductCard,
  FoodProductCard,
  HealthProductCard,
  HomeProductCard,
  ToysProductCard,
} from './products';

// Individual category cards (for direct access if needed)
export {
  FashionCategoryCard,
  ElectronicsCategoryCard,
  CosmeticsCategoryCard,
  FoodCategoryCard,
  HealthCategoryCard,
  HomeCategoryCard,
  ToysCategoryCard,
} from './categories';
