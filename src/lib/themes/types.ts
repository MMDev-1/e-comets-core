// Production Theme System Types
// Comprehensive type definitions for the unified theme architecture

export type ThemeCategoryId = 
  | 'fashion'
  | 'electronics'
  | 'food'
  | 'beauty'
  | 'jewelry'
  | 'home'
  | 'toys';

export interface ThemeCategory {
  id: ThemeCategoryId;
  name: string;
  icon: string;
  description: string;
  inspirations: ThemeInspiration[];
}

export interface ThemeInspiration {
  name: string;
  url: string;
  description: string;
}

// Color tokens in HSL format
export interface ColorTokens {
  // Core
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  accent: string;
  accentForeground: string;
  
  // Backgrounds
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  muted: string;
  mutedForeground: string;
  
  // UI
  border: string;
  input: string;
  ring: string;
  
  // Status
  success: string;
  warning: string;
  error: string;
  info: string;
  
  // Theme-specific
  highlight: string;
  subtle: string;
}

export interface TypographyTokens {
  displayFont: string;
  headingFont: string;
  bodyFont: string;
  monoFont: string;
  letterSpacing: {
    tight: string;
    normal: string;
    wide: string;
    wider: string;
  };
}

export interface LayoutTokens {
  containerMaxWidth: string;
  sectionPadding: string;
  gridGap: string;
  borderRadius: {
    none: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    full: string;
  };
}

export interface DesignTokens {
  colors: ColorTokens;
  typography: TypographyTokens;
  layout: LayoutTokens;
}

// Section configuration for page layouts
export type SectionTypeV3 = 
  // Layout
  | 'header'
  | 'header-premium'
  | 'header-minimal'
  | 'footer'
  | 'top-bar'
  | 'marquee-bar'
  
  // Hero
  | 'hero-fullscreen'
  | 'hero-carousel'
  | 'hero-split'
  | 'hero-video'
  | 'hero-minimal'
  
  // Products
  | 'product-grid'
  | 'product-carousel'
  | 'product-featured'
  | 'flash-deals'
  | 'bestsellers'
  | 'new-arrivals'
  
  // Categories
  | 'category-grid'
  | 'category-carousel'
  | 'category-banner'
  
  // Content
  | 'text-block'
  | 'image-gallery'
  | 'video-embed'
  | 'testimonials'
  | 'newsletter'
  | 'trust-badges'
  | 'promo-banner'
  | 'instagram-feed'
  
  // Industry-specific
  | 'lookbook'              // Fashion
  | 'size-guide'            // Fashion
  | 'spec-comparison'       // Electronics
  | 'tech-specs'            // Electronics
  | 'recipe-card'           // Food
  | 'menu-showcase'         // Food
  | 'before-after'          // Beauty
  | 'ingredient-spotlight'  // Beauty
  | 'jewelry-showcase'      // Jewelry
  | 'craftsmanship'         // Jewelry
  | 'room-visualizer'       // Home
  | 'collection-by-room'    // Home
  | 'age-filter'            // Toys
  | 'gift-guide';           // Toys

export interface SectionConfig {
  id: string;
  type: SectionTypeV3;
  enabled: boolean;
  settings: Record<string, unknown>;
}

export interface PageLayout {
  sections: SectionConfig[];
}

export interface ThemeFeatures {
  stickyHeader: boolean;
  transparentHeader: boolean;
  megaMenu: boolean;
  searchStyle: 'modal' | 'dropdown' | 'inline' | 'none';
  quickView: boolean;
  wishlist: boolean;
  compare: boolean;
  productZoom: boolean;
  stickyAddToCart: boolean;
  productGridColumns: 2 | 3 | 4 | 5;
  infiniteScroll: boolean;
  reviews: boolean;
  socialShare: boolean;
  whatsappSupport: boolean;
  aiRecommendations: boolean;
}

// Complete theme definition
export interface ProductionTheme {
  id: string;
  name: string;
  description: string;
  category: ThemeCategoryId;
  version: string;
  isDefault: boolean;
  isPremium: boolean;
  
  // Visual preview
  thumbnail: string;
  previewImages: string[];
  
  // Inspirations
  inspirations: string[];
  
  // Design system
  tokens: DesignTokens;
  features: ThemeFeatures;
  
  // Default page layouts
  pages: {
    homepage: PageLayout;
    collection: PageLayout;
    product: PageLayout;
    cart: PageLayout;
    checkout: PageLayout;
    account: PageLayout;
  };
}

// Store's customized theme configuration
export interface StoreThemeConfig {
  themeId: string;
  customTokens?: Partial<DesignTokens>;
  customFeatures?: Partial<ThemeFeatures>;
  pages: {
    homepage: PageLayout;
    collection?: PageLayout;
    product?: PageLayout;
    cart?: PageLayout;
    checkout?: PageLayout;
    account?: PageLayout;
  };
  globalSettings: {
    logoUrl?: string;
    faviconUrl?: string;
    siteName?: string;
    socialLinks?: Record<string, string>;
  };
}

// Theme generation request for AI
export interface ThemeGenerationRequest {
  businessType: ThemeCategoryId;
  brandName: string;
  brandDescription?: string;
  primaryColor?: string;
  style?: 'minimal' | 'modern' | 'luxurious' | 'playful' | 'professional';
  targetAudience?: string;
}
