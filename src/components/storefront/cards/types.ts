// Shared types for storefront cards
// All card components use these contracts

import { ThemeId } from '@/themes/types';

export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  rating?: number;
  reviewCount?: number;
  tags?: string[];
  category?: string;
  specs?: string[];
  nutrition?: string;
  ageRange?: string;
}

export interface ProductCardProps {
  product: ProductCardData;
  storeSlug: string;
  onAddToCart?: (product: ProductCardData) => void;
  onWishlist?: (product: ProductCardData) => void;
  className?: string;
}

export interface CategoryCardData {
  id: string;
  name: string;
  slug: string;
  image?: string;
  description?: string;
  productCount?: number;
}

export interface CategoryCardProps {
  category: CategoryCardData;
  storeSlug: string;
  className?: string;
}

// Theme-aware wrapper props
export interface ThemeProductCardProps extends ProductCardProps {
  themeId: ThemeId;
}

export interface ThemeCategoryCardProps extends CategoryCardProps {
  themeId: ThemeId;
}
