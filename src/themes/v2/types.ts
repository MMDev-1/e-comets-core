// V2 Theme System Types - Luxury Premium Architecture

// The 7 industry-specific themes
export type ThemeId = 
  | 'health-beauty'
  | 'clothing-accessories'
  | 'electronics-technology'
  | 'food-beverages'
  | 'jewelry-watches'
  | 'home-garden'
  | 'toys-baby';

// Theme metadata for display
export interface ThemeMeta {
  id: ThemeId;
  name: string;
  description: string;
  icon: string;
  inspirations: string[];
}

// Design tokens structure
export interface DesignTokens {
  colors: ColorTokens;
  typography: TypographyTokens;
  spacing: SpacingTokens;
  borders: BorderTokens;
  shadows: ShadowTokens;
  animations: AnimationTokens;
}

export interface ColorTokens {
  // Core palette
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
  
  // UI elements
  border: string;
  input: string;
  ring: string;
  
  // Status colors
  success: string;
  warning: string;
  error: string;
  info: string;
  
  // Theme-specific accents
  highlight: string;
  subtle: string;
}

export interface TypographyTokens {
  // Font families
  displayFont: string;
  headingFont: string;
  bodyFont: string;
  
  // Font sizes (rem)
  fontSizes: {
    xs: string;
    sm: string;
    base: string;
    lg: string;
    xl: string;
    '2xl': string;
    '3xl': string;
    '4xl': string;
    '5xl': string;
    '6xl': string;
  };
  
  // Font weights
  fontWeights: {
    light: number;
    normal: number;
    medium: number;
    semibold: number;
    bold: number;
  };
  
  // Line heights
  lineHeights: {
    tight: number;
    normal: number;
    relaxed: number;
  };
  
  // Letter spacing
  letterSpacing: {
    tight: string;
    normal: string;
    wide: string;
    wider: string;
  };
}

export interface SpacingTokens {
  unit: number; // Base unit in px (typically 4 or 8)
  scale: number[]; // Multipliers [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 64]
  containerMaxWidth: string;
  containerPadding: string;
  sectionGap: string;
  gridGap: string;
}

export interface BorderTokens {
  radius: {
    none: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    full: string;
  };
  width: {
    thin: string;
    normal: string;
    thick: string;
  };
}

export interface ShadowTokens {
  none: string;
  sm: string;
  md: string;
  lg: string;
  xl: string;
  inner: string;
  glow: string;
}

export interface AnimationTokens {
  duration: {
    fast: string;
    normal: string;
    slow: string;
  };
  easing: {
    ease: string;
    easeIn: string;
    easeOut: string;
    easeInOut: string;
    spring: string;
  };
}

// Section system types
export type SectionType =
  // Header & Navigation
  | 'header'
  | 'announcement-bar'
  | 'mega-menu'
  
  // Hero sections
  | 'hero-banner'
  | 'hero-slider'
  | 'hero-video'
  | 'hero-split'
  
  // Product sections
  | 'featured-products'
  | 'product-grid'
  | 'product-carousel'
  | 'product-tabs'
  | 'flash-deals'
  | 'new-arrivals'
  | 'bestsellers'
  
  // Category sections
  | 'category-grid'
  | 'category-carousel'
  | 'category-banner'
  
  // Content sections
  | 'rich-text'
  | 'image-gallery'
  | 'video-embed'
  | 'testimonials'
  | 'trust-badges'
  | 'brand-logos'
  | 'instagram-feed'
  | 'newsletter'
  | 'countdown-timer'
  
  // Promotional
  | 'promo-banner'
  | 'promo-grid'
  | 'sale-banner'
  
  // Utility
  | 'spacer'
  | 'divider'
  | 'custom-html'
  
  // Footer
  | 'footer';

export interface SectionConfig {
  id: string;
  type: SectionType;
  enabled: boolean;
  settings: Record<string, unknown>;
  mobileVisible?: boolean;
  desktopVisible?: boolean;
  planRequired?: 'starter' | 'grow' | 'business' | 'enterprise';
}

export interface PageLayout {
  id: string;
  name: string;
  type: 'home' | 'collection' | 'product' | 'cart' | 'checkout' | 'account' | 'cms';
  sections: SectionConfig[];
}

// Theme configuration
export interface ThemeConfig {
  id: ThemeId;
  meta: ThemeMeta;
  tokens: DesignTokens;
  defaultLayouts: {
    home: PageLayout;
    collection: PageLayout;
    product: PageLayout;
    cart: PageLayout;
    checkout: PageLayout;
    account: PageLayout;
  };
  features: ThemeFeatures;
}

export interface ThemeFeatures {
  // Header options
  stickyHeader: boolean;
  transparentHeader: boolean;
  megaMenu: boolean;
  searchStyle: 'modal' | 'dropdown' | 'inline';
  
  // Product options
  quickView: boolean;
  wishlist: boolean;
  compare: boolean;
  productZoom: boolean;
  stickyAddToCart: boolean;
  
  // Layout options
  productGridColumns: 2 | 3 | 4 | 5;
  infiniteScroll: boolean;
  lazyLoad: boolean;
  
  // Social features
  socialShare: boolean;
  reviews: boolean;
  
  // Extras
  whatsappSupport: boolean;
  liveChat: boolean;
  aiRecommendations: boolean;
}

// Page Builder types
export interface PageBuilderState {
  sections: SectionConfig[];
  selectedSectionId: string | null;
  isDragging: boolean;
  previewMode: 'desktop' | 'tablet' | 'mobile';
  hasUnsavedChanges: boolean;
}

export interface SectionDefinition {
  type: SectionType;
  name: string;
  description: string;
  icon: string;
  category: 'header' | 'hero' | 'products' | 'categories' | 'content' | 'promo' | 'utility' | 'footer';
  defaultSettings: Record<string, unknown>;
  settingsSchema: SettingsSchema;
  planRequired?: 'starter' | 'grow' | 'business' | 'enterprise';
}

export interface SettingsSchema {
  fields: SettingsField[];
}

export interface SettingsField {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'color' | 'image' | 'select' | 'toggle' | 'range' | 'products' | 'categories';
  defaultValue: unknown;
  options?: { label: string; value: string }[];
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  helpText?: string;
}

// Store theme state (persisted to database)
export interface StoreThemeState {
  themeId: ThemeId;
  customTokens?: Partial<DesignTokens>;
  layouts: {
    home: PageLayout;
    collection?: PageLayout;
    product?: PageLayout;
    cart?: PageLayout;
    checkout?: PageLayout;
    account?: PageLayout;
  };
  globalSettings: {
    logoUrl?: string;
    faviconUrl?: string;
    announcementBar?: {
      enabled: boolean;
      text: string;
      link?: string;
    };
    socialLinks?: Record<string, string>;
  };
}
