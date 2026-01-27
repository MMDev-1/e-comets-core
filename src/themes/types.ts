// Theme System Types - 7 Professional E-commerce Themes
// Uses unified theme IDs matching database enum

// Unified theme IDs (matches database store_theme enum)
export type ThemeId = 
  | 'fashion'      // Zara/ASOS inspired
  | 'cosmetics'    // Sephora inspired (formerly 'beauty')
  | 'electronics'  // Amazon inspired
  | 'food'         // ThriveMarket inspired
  | 'health'       // Tiffany/wellness inspired (formerly 'jewelry')
  | 'home'         // Wayfair inspired
  | 'toys';        // Primary inspired (formerly 'kids')

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  description: string;
  inspiration: string[];
  thumbnail: string;
  colors: ThemeColors;
  typography: ThemeTypography;
  layout: ThemeLayout;
}

export interface ThemeColors {
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  accent: string;
  accentForeground: string;
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  muted: string;
  mutedForeground: string;
  border: string;
  success: string;
  warning: string;
  error: string;
}

export interface ThemeTypography {
  displayFont: string;
  headingFont: string;
  bodyFont: string;
  fontSize: {
    xs: string;
    sm: string;
    base: string;
    lg: string;
    xl: string;
    '2xl': string;
    '3xl': string;
    '4xl': string;
  };
}

export interface ThemeLayout {
  containerMaxWidth: string;
  borderRadius: string;
  headerStyle: 'minimal' | 'classic' | 'mega' | 'split';
  productCardStyle: 'minimal' | 'detailed' | 'hover-reveal';
  gridColumns: number;
}

// Product types for storefront
export interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  description?: string;
  shortDescription?: string;
  category?: string;
  rating?: number;
  reviewCount?: number;
  inStock?: boolean;
  tags?: string[];
  variants?: ProductVariant[];
}

export interface ProductVariant {
  id: string;
  name: string;
  price?: number;
  sku?: string;
  quantity?: number;
  options?: Record<string, string>;
  image?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  image?: string;
  description?: string;
  productCount?: number;
  parentId?: string;
}

export interface CartItem {
  id: string;
  productId: string;
  variantId?: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface WishlistItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  image: string;
  addedAt: Date;
}

// Store data for themes
export interface StoreData {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  description?: string;
  currency?: string;
  themeId?: ThemeId;
}
