// Business-First Architecture Types
// Core types for the multi-tenant e-commerce SaaS

export type BusinessType = 
  | 'fashion'
  | 'beauty'
  | 'electronics'
  | 'food'
  | 'jewelry'
  | 'home'
  | 'kids';

export interface BusinessTypeConfig {
  id: BusinessType;
  name: string;
  description: string;
  icon: string;
  color: string;
  inspirations: string[]; // Real brands for reference
  defaultTheme: ThemePresetId;
  availableThemes: ThemePresetId[];
  sectionLibrary: SectionDefinition[];
  aiPromptContext: AIPromptContext;
}

export type ThemePresetId = 
  // Fashion themes
  | 'fashion-luxe'
  | 'fashion-minimal'
  // Beauty themes
  | 'beauty-glow'
  | 'beauty-clean'
  // Electronics themes
  | 'electronics-tech'
  | 'electronics-minimal'
  // Food themes
  | 'food-warm'
  | 'food-fresh'
  // Jewelry themes
  | 'jewelry-luxury'
  | 'jewelry-modern'
  // Home themes
  | 'home-cozy'
  | 'home-scandinavian'
  // Kids themes
  | 'kids-playful'
  | 'kids-soft';

export interface ThemePreset {
  id: ThemePresetId;
  name: string;
  description: string;
  previewImage: string;
  businessType: BusinessType;
  tokens: ThemeTokens;
  defaultSections: SectionType[];
  lockedStructure: boolean; // If true, merchant can't change layout structure
}

export interface ThemeTokens {
  // Colors
  colors: {
    primary: string;
    primaryForeground: string;
    secondary: string;
    secondaryForeground: string;
    accent: string;
    accentForeground: string;
    background: string;
    foreground: string;
    muted: string;
    mutedForeground: string;
    card: string;
    cardForeground: string;
    border: string;
    success: string;
    warning: string;
    error: string;
  };
  // Typography
  typography: {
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
    fontWeight: {
      light: number;
      normal: number;
      medium: number;
      semibold: number;
      bold: number;
    };
    letterSpacing: {
      tight: string;
      normal: string;
      wide: string;
    };
  };
  // Spacing
  spacing: {
    containerMaxWidth: string;
    sectionPadding: string;
    gridGap: string;
  };
  // Borders
  borders: {
    radius: {
      none: string;
      sm: string;
      md: string;
      lg: string;
      xl: string;
      full: string;
    };
  };
  // Shadows
  shadows: {
    sm: string;
    md: string;
    lg: string;
    xl: string;
  };
}

// Section System
export type SectionCategory = 
  | 'hero'
  | 'products'
  | 'categories'
  | 'social-proof'
  | 'content'
  | 'conversion'
  | 'utility';

export type SectionType =
  // Universal sections
  | 'header'
  | 'footer'
  | 'announcement-bar'
  | 'newsletter'
  | 'trust-badges'
  // Hero sections
  | 'hero-banner'
  | 'hero-carousel'
  | 'hero-video'
  | 'hero-split'
  // Product sections
  | 'featured-products'
  | 'product-grid'
  | 'product-carousel'
  | 'new-arrivals'
  | 'bestsellers'
  | 'flash-deals'
  // Category sections
  | 'category-grid'
  | 'category-carousel'
  | 'category-banner'
  // Social proof
  | 'testimonials'
  | 'reviews-carousel'
  | 'instagram-feed'
  | 'brand-logos'
  // Content
  | 'rich-text'
  | 'image-gallery'
  | 'video-embed'
  | 'blog-posts'
  // Promotional
  | 'promo-banner'
  | 'countdown-timer'
  | 'sale-banner'
  // Business-specific sections
  | 'before-after'        // Beauty
  | 'ingredient-spotlight' // Beauty
  | 'routine-builder'      // Beauty
  | 'shade-finder'         // Beauty
  | 'spec-comparison'      // Electronics
  | 'tech-specs'           // Electronics
  | 'compatibility-checker'// Electronics
  | 'menu-showcase'        // Food
  | 'reservation-cta'      // Food
  | 'chef-pick'            // Food
  | 'materials-story'      // Jewelry
  | 'craftsmanship'        // Jewelry
  | 'gift-finder'          // Jewelry
  | 'room-visualizer'      // Home
  | 'collection-by-room'   // Home
  | 'sustainability'       // Home
  | 'age-filter'           // Kids
  | 'safety-badges'        // Kids
  | 'gift-guide'           // Kids
  | 'lookbook'             // Fashion
  | 'style-guide'          // Fashion
  | 'size-guide'           // Fashion
  | 'outfit-builder';      // Fashion

export interface SectionDefinition {
  type: SectionType;
  name: string;
  description: string;
  icon: string;
  category: SectionCategory;
  previewImage?: string;
  defaultSettings: Record<string, unknown>;
  settingsSchema: SettingsField[];
  aiGeneratable: boolean;
  businessTypes: BusinessType[]; // Which business types can use this
  planRequired?: 'starter' | 'grow' | 'business' | 'enterprise';
}

export interface SettingsField {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'color' | 'image' | 'select' | 'toggle' | 'range' | 'products' | 'categories' | 'rich-text';
  defaultValue: unknown;
  options?: { label: string; value: string }[];
  min?: number;
  max?: number;
  placeholder?: string;
  helpText?: string;
  aiAssisted?: boolean; // Can AI generate this field
}

export interface SectionInstance {
  id: string;
  type: SectionType;
  enabled: boolean;
  settings: Record<string, unknown>;
  order: number;
}

// AI System
export interface AIPromptContext {
  industry: string;
  tone: string[];
  keywords: string[];
  avoidWords: string[];
  contentStyle: string;
  imageStyle: string;
}

export interface AIGenerationRequest {
  type: 'homepage' | 'section' | 'content' | 'image';
  businessType: BusinessType;
  brandTone: 'luxury' | 'playful' | 'minimal' | 'bold' | 'warm';
  sectionType?: SectionType;
  context?: Record<string, unknown>;
}

export interface AIGenerationResult {
  success: boolean;
  data?: {
    sections?: SectionInstance[];
    content?: Record<string, string>;
    imagePrompt?: string;
    imageUrl?: string;
  };
  error?: string;
}

// Page Builder State
export interface PageBuilderState {
  businessType: BusinessType;
  themePreset: ThemePresetId;
  currentPage: 'homepage' | 'collection' | 'product' | 'cart' | 'checkout';
  sections: SectionInstance[];
  selectedSectionId: string | null;
  previewMode: 'desktop' | 'tablet' | 'mobile';
  hasUnsavedChanges: boolean;
  isAIGenerating: boolean;
}

// Store Theme Configuration (persisted to database)
export interface StoreThemeConfig {
  businessType: BusinessType;
  themePreset: ThemePresetId;
  customTokens?: Partial<ThemeTokens>;
  pages: {
    homepage: SectionInstance[];
    collection: SectionInstance[];
    product: SectionInstance[];
    cart: SectionInstance[];
    checkout: SectionInstance[];
  };
  globalSettings: {
    logoUrl?: string;
    faviconUrl?: string;
    announcementBar?: {
      enabled: boolean;
      text: string;
      link?: string;
      backgroundColor?: string;
      textColor?: string;
    };
    socialLinks?: Record<string, string>;
  };
}
