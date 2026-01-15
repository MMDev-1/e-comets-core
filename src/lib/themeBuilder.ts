// Unified Theme Builder System
// Merges themes and page builder into one powerful interface

export type BusinessTheme = 
  | 'fashion' 
  | 'electronics' 
  | 'beauty' 
  | 'grocery' 
  | 'home' 
  | 'jewelry' 
  | 'general';

export interface ThemeDefinition {
  id: BusinessTheme;
  name: string;
  icon: string;
  description: string;
  industry: string;
  colors: ThemeColors;
  typography: ThemeTypography;
  layout: ThemeLayout;
  inspiration?: string;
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
}

export interface ThemeTypography {
  displayFont: string;
  bodyFont: string;
  headingWeight: '300' | '400' | '500' | '600' | '700';
  bodyWeight: '300' | '400' | '500';
  headingScale: 'compact' | 'normal' | 'large' | 'display';
  letterSpacing: 'tight' | 'normal' | 'wide';
}

export interface ThemeLayout {
  headerStyle: 'minimal' | 'classic' | 'centered' | 'mega-menu';
  footerStyle: 'minimal' | 'standard' | 'mega' | 'centered';
  containerWidth: 'narrow' | 'standard' | 'wide' | 'full';
  sectionSpacing: 'compact' | 'normal' | 'spacious';
  borderRadius: 'none' | 'small' | 'medium' | 'large';
  productCardStyle: 'minimal' | 'detailed' | 'editorial' | 'overlay';
  gridColumns: 3 | 4 | 5;
}

// Section Types for Page Builder
export type SectionType = 
  | 'hero'
  | 'featured-products'
  | 'product-carousel'
  | 'category-grid'
  | 'category-carousel'
  | 'promo-banner'
  | 'promo-banners-grid'
  | 'info-bar'
  | 'marquee-banner'
  | 'product-grid'
  | 'flash-deals'
  | 'testimonials'
  | 'newsletter'
  | 'trust-badges'
  | 'image-gallery'
  | 'video-embed'
  | 'countdown-timer'
  | 'custom-html'
  | 'instagram-feed'
  | 'related-products'
  | 'upsells';

export interface SectionConfig {
  id: string;
  type: SectionType;
  enabled: boolean;
  order: number;
  settings: SectionSettings;
  visibleOnDesktop: boolean;
  visibleOnMobile: boolean;
}

export interface SectionSettings {
  // Common
  title?: string;
  subtitle?: string;
  backgroundColor?: string;
  backgroundImage?: string;
  padding?: 'none' | 'small' | 'medium' | 'large';
  margin?: 'none' | 'small' | 'medium' | 'large';
  
  // Layout
  layout?: 'grid' | 'slider' | 'split' | 'stacked' | 'masonry';
  columns?: 2 | 3 | 4 | 5 | 6;
  alignment?: 'left' | 'center' | 'right';
  
  // Animation
  animation?: 'fade-up' | 'fade-in' | 'slide-left' | 'slide-right' | 'scale' | 'none';
  
  // Content specific
  [key: string]: unknown;
}

export interface PageConfig {
  id: string;
  name: string;
  slug: string;
  type: 'homepage' | 'product' | 'collection' | 'custom';
  sections: SectionConfig[];
  lastUpdated: string;
}

export interface ThemeBuilderConfig {
  themeId: BusinessTheme;
  branding: BrandingConfig;
  pages: {
    homepage: PageConfig;
    product: PageConfig;
    collection: PageConfig;
    cart: PageConfig;
    custom: PageConfig[];
  };
  features: FeatureToggles;
  customCSS: string;
}

export interface BrandingConfig {
  colors: ThemeColors;
  typography: ThemeTypography;
  layout: ThemeLayout;
}

export interface FeatureToggles {
  reviews: boolean;
  wishlist: boolean;
  compare: boolean;
  quickView: boolean;
  sizeGuide: boolean;
  stockAlerts: boolean;
  relatedProducts: boolean;
  recentlyViewed: boolean;
  trustBadges: boolean;
  stickyAddToCart: boolean;
  currencySelector: boolean;
  languageSelector: boolean;
  darkMode: boolean;
}

// 7 Professional Business Themes
export const businessThemes: Record<BusinessTheme, ThemeDefinition> = {
  fashion: {
    id: 'fashion',
    name: 'Fashion & Apparel',
    icon: '👗',
    description: 'Clean, premium design with strong imagery and elegant typography',
    industry: 'Fashion & Apparel',
    inspiration: 'blakelyclothing.com',
    colors: {
      primary: '0 0% 0%',
      primaryForeground: '0 0% 100%',
      secondary: '0 0% 96%',
      secondaryForeground: '0 0% 15%',
      accent: '0 0% 20%',
      accentForeground: '0 0% 100%',
      background: '0 0% 100%',
      foreground: '0 0% 10%',
      card: '0 0% 100%',
      cardForeground: '0 0% 10%',
      muted: '0 0% 96%',
      mutedForeground: '0 0% 45%',
      border: '0 0% 90%',
    },
    typography: {
      displayFont: 'Playfair Display',
      bodyFont: 'Inter',
      headingWeight: '500',
      bodyWeight: '400',
      headingScale: 'large',
      letterSpacing: 'wide',
    },
    layout: {
      headerStyle: 'centered',
      footerStyle: 'mega',
      containerWidth: 'wide',
      sectionSpacing: 'spacious',
      borderRadius: 'none',
      productCardStyle: 'minimal',
      gridColumns: 4,
    },
  },
  electronics: {
    id: 'electronics',
    name: 'Electronics & Gadgets',
    icon: '💻',
    description: 'Modern, tech-focused design with specs and comparison features',
    industry: 'Electronics & Gadgets',
    colors: {
      primary: '217 91% 50%',
      primaryForeground: '0 0% 100%',
      secondary: '220 14% 96%',
      secondaryForeground: '220 30% 15%',
      accent: '199 89% 48%',
      accentForeground: '0 0% 100%',
      background: '220 14% 98%',
      foreground: '220 30% 10%',
      card: '0 0% 100%',
      cardForeground: '220 30% 10%',
      muted: '220 15% 94%',
      mutedForeground: '220 15% 42%',
      border: '220 15% 88%',
    },
    typography: {
      displayFont: 'Inter',
      bodyFont: 'Inter',
      headingWeight: '600',
      bodyWeight: '400',
      headingScale: 'normal',
      letterSpacing: 'tight',
    },
    layout: {
      headerStyle: 'mega-menu',
      footerStyle: 'standard',
      containerWidth: 'wide',
      sectionSpacing: 'normal',
      borderRadius: 'medium',
      productCardStyle: 'detailed',
      gridColumns: 4,
    },
  },
  beauty: {
    id: 'beauty',
    name: 'Beauty & Cosmetics',
    icon: '💄',
    description: 'Luxurious, feminine design with soft colors and elegant touches',
    industry: 'Beauty & Cosmetics',
    colors: {
      primary: '340 65% 47%',
      primaryForeground: '0 0% 100%',
      secondary: '330 30% 96%',
      secondaryForeground: '340 30% 20%',
      accent: '30 65% 60%',
      accentForeground: '0 0% 10%',
      background: '0 0% 100%',
      foreground: '340 20% 15%',
      card: '0 0% 100%',
      cardForeground: '340 20% 15%',
      muted: '330 20% 96%',
      mutedForeground: '340 15% 45%',
      border: '330 20% 90%',
    },
    typography: {
      displayFont: 'Cormorant Garamond',
      bodyFont: 'Lato',
      headingWeight: '500',
      bodyWeight: '400',
      headingScale: 'large',
      letterSpacing: 'wide',
    },
    layout: {
      headerStyle: 'centered',
      footerStyle: 'mega',
      containerWidth: 'standard',
      sectionSpacing: 'spacious',
      borderRadius: 'large',
      productCardStyle: 'editorial',
      gridColumns: 4,
    },
  },
  grocery: {
    id: 'grocery',
    name: 'Grocery & Daily Needs',
    icon: '🥬',
    description: 'Fresh, organic feel with warm colors and easy navigation',
    industry: 'Grocery & Daily Needs',
    colors: {
      primary: '142 70% 35%',
      primaryForeground: '0 0% 100%',
      secondary: '48 90% 95%',
      secondaryForeground: '25 50% 20%',
      accent: '25 85% 55%',
      accentForeground: '0 0% 100%',
      background: '48 40% 98%',
      foreground: '25 30% 15%',
      card: '0 0% 100%',
      cardForeground: '25 30% 15%',
      muted: '48 30% 94%',
      mutedForeground: '25 20% 45%',
      border: '48 25% 88%',
    },
    typography: {
      displayFont: 'Nunito',
      bodyFont: 'Open Sans',
      headingWeight: '700',
      bodyWeight: '400',
      headingScale: 'normal',
      letterSpacing: 'normal',
    },
    layout: {
      headerStyle: 'classic',
      footerStyle: 'standard',
      containerWidth: 'wide',
      sectionSpacing: 'normal',
      borderRadius: 'medium',
      productCardStyle: 'detailed',
      gridColumns: 5,
    },
  },
  home: {
    id: 'home',
    name: 'Home & Furniture',
    icon: '🏠',
    description: 'Scandinavian-inspired minimal design with focus on lifestyle imagery',
    industry: 'Home & Furniture',
    colors: {
      primary: '30 10% 30%',
      primaryForeground: '0 0% 100%',
      secondary: '30 15% 95%',
      secondaryForeground: '30 20% 20%',
      accent: '180 25% 45%',
      accentForeground: '0 0% 100%',
      background: '30 10% 98%',
      foreground: '30 15% 15%',
      card: '0 0% 100%',
      cardForeground: '30 15% 15%',
      muted: '30 10% 94%',
      mutedForeground: '30 10% 45%',
      border: '30 10% 88%',
    },
    typography: {
      displayFont: 'DM Serif Display',
      bodyFont: 'Work Sans',
      headingWeight: '400',
      bodyWeight: '400',
      headingScale: 'display',
      letterSpacing: 'normal',
    },
    layout: {
      headerStyle: 'minimal',
      footerStyle: 'mega',
      containerWidth: 'wide',
      sectionSpacing: 'spacious',
      borderRadius: 'small',
      productCardStyle: 'editorial',
      gridColumns: 3,
    },
  },
  jewelry: {
    id: 'jewelry',
    name: 'Jewelry & Luxury',
    icon: '💎',
    description: 'Ultra-premium design with dark elegance and gold accents',
    industry: 'Jewelry & Luxury',
    colors: {
      primary: '45 80% 45%',
      primaryForeground: '0 0% 5%',
      secondary: '0 0% 10%',
      secondaryForeground: '45 60% 85%',
      accent: '45 60% 60%',
      accentForeground: '0 0% 5%',
      background: '0 0% 5%',
      foreground: '0 0% 95%',
      card: '0 0% 10%',
      cardForeground: '0 0% 95%',
      muted: '0 0% 15%',
      mutedForeground: '0 0% 60%',
      border: '0 0% 20%',
    },
    typography: {
      displayFont: 'Cinzel',
      bodyFont: 'Raleway',
      headingWeight: '400',
      bodyWeight: '300',
      headingScale: 'large',
      letterSpacing: 'wide',
    },
    layout: {
      headerStyle: 'minimal',
      footerStyle: 'centered',
      containerWidth: 'standard',
      sectionSpacing: 'spacious',
      borderRadius: 'none',
      productCardStyle: 'overlay',
      gridColumns: 3,
    },
  },
  general: {
    id: 'general',
    name: 'General Store',
    icon: '🛒',
    description: 'Versatile, conversion-focused design for multi-category stores',
    industry: 'Multi-Category',
    colors: {
      primary: '220 80% 50%',
      primaryForeground: '0 0% 100%',
      secondary: '220 20% 96%',
      secondaryForeground: '220 30% 15%',
      accent: '150 60% 45%',
      accentForeground: '0 0% 100%',
      background: '0 0% 100%',
      foreground: '220 20% 10%',
      card: '0 0% 100%',
      cardForeground: '220 20% 10%',
      muted: '220 15% 95%',
      mutedForeground: '220 15% 45%',
      border: '220 15% 90%',
    },
    typography: {
      displayFont: 'Poppins',
      bodyFont: 'Inter',
      headingWeight: '600',
      bodyWeight: '400',
      headingScale: 'normal',
      letterSpacing: 'normal',
    },
    layout: {
      headerStyle: 'mega-menu',
      footerStyle: 'mega',
      containerWidth: 'wide',
      sectionSpacing: 'normal',
      borderRadius: 'medium',
      productCardStyle: 'detailed',
      gridColumns: 4,
    },
  },
};

// Section definitions with labels and icons
export const sectionDefinitions: Record<SectionType, { label: string; icon: string; description: string }> = {
  'hero': { label: 'Hero Banner', icon: '🎯', description: 'Full-width banner with CTA' },
  'featured-products': { label: 'Featured Products', icon: '⭐', description: 'Handpicked product showcase' },
  'product-carousel': { label: 'Product Carousel', icon: '🎠', description: 'Sliding product display' },
  'category-grid': { label: 'Category Grid', icon: '📦', description: 'Visual category navigation' },
  'category-carousel': { label: 'Category Carousel', icon: '📁', description: 'Sliding category display' },
  'promo-banner': { label: 'Promo Banner', icon: '📢', description: 'Promotional announcement' },
  'promo-banners-grid': { label: 'Promo Grid', icon: '🎴', description: 'Multiple promo banners' },
  'info-bar': { label: 'Info Bar', icon: '🏷️', description: 'Shipping, returns, support info' },
  'marquee-banner': { label: 'Marquee Banner', icon: '📜', description: 'Scrolling text banner' },
  'product-grid': { label: 'Product Grid', icon: '🛍️', description: 'Full product listing' },
  'flash-deals': { label: 'Flash Deals', icon: '⚡', description: 'Limited time offers' },
  'testimonials': { label: 'Testimonials', icon: '💬', description: 'Customer reviews' },
  'newsletter': { label: 'Newsletter', icon: '📧', description: 'Email signup form' },
  'trust-badges': { label: 'Trust Badges', icon: '🛡️', description: 'Security & guarantee badges' },
  'image-gallery': { label: 'Image Gallery', icon: '🖼️', description: 'Photo gallery with lightbox' },
  'video-embed': { label: 'Video Embed', icon: '🎬', description: 'YouTube or Vimeo embed' },
  'countdown-timer': { label: 'Countdown', icon: '⏰', description: 'Sale countdown timer' },
  'custom-html': { label: 'Custom HTML', icon: '💻', description: 'Custom code block' },
  'instagram-feed': { label: 'Instagram', icon: '📸', description: 'Social media feed' },
  'related-products': { label: 'Related Products', icon: '🔗', description: 'Product recommendations' },
  'upsells': { label: 'Upsells', icon: '📈', description: 'Cross-sell recommendations' },
};

// Default section configurations
export function createDefaultSection(type: SectionType, order: number): SectionConfig {
  const base: SectionConfig = {
    id: `${type}-${Date.now()}-${order}`,
    type,
    enabled: true,
    order,
    visibleOnDesktop: true,
    visibleOnMobile: true,
    settings: {
      padding: 'medium',
      margin: 'medium',
      animation: 'fade-up',
    },
  };

  // Add type-specific defaults
  switch (type) {
    case 'hero':
      base.settings = { ...base.settings, layout: 'stacked', height: 'large', overlayOpacity: 30 };
      break;
    case 'featured-products':
      base.settings = { ...base.settings, title: 'Featured Products', columns: 4, limit: 8 };
      break;
    case 'product-carousel':
      base.settings = { ...base.settings, title: 'Trending Now', autoPlay: true };
      break;
    case 'category-grid':
      base.settings = { ...base.settings, title: 'Shop by Category', columns: 3 };
      break;
    case 'testimonials':
      base.settings = { ...base.settings, title: 'What Customers Say', layout: 'slider' };
      break;
    case 'newsletter':
      base.settings = { ...base.settings, title: 'Stay Updated', subtitle: 'Subscribe for exclusive offers' };
      break;
    case 'trust-badges':
      base.settings = { ...base.settings, layout: 'grid', columns: 4 };
      break;
    case 'custom-html':
      base.settings = { ...base.settings, htmlContent: '<div class="p-8 text-center"><h2>Custom Content</h2><p>Add your own HTML here</p></div>' };
      break;
  }

  return base;
}

// Create default page configuration for a theme
export function createDefaultPageConfig(type: PageConfig['type'], themeId: BusinessTheme): PageConfig {
  const now = new Date().toISOString();
  
  // Industry-specific section configurations
  const industrySections: Record<BusinessTheme, { homepage: SectionConfig[]; product: SectionConfig[]; collection: SectionConfig[] }> = {
    fashion: {
      homepage: [
        { ...createDefaultSection('hero', 0), settings: { ...createDefaultSection('hero', 0).settings, height: 'full', overlayOpacity: 20, textAlign: 'center' } },
        { ...createDefaultSection('category-grid', 1), settings: { ...createDefaultSection('category-grid', 1).settings, title: 'Shop by Collection', columns: 3 } },
        { ...createDefaultSection('featured-products', 2), settings: { ...createDefaultSection('featured-products', 2).settings, title: 'New Arrivals', columns: 4, limit: 8 } },
        { ...createDefaultSection('promo-banner', 3), enabled: true },
        { ...createDefaultSection('product-carousel', 4), settings: { ...createDefaultSection('product-carousel', 4).settings, title: 'Trending Now' } },
        { ...createDefaultSection('instagram-feed', 5), enabled: true, settings: { title: 'Shop The Look', columns: 6, padding: 'medium' } },
        { ...createDefaultSection('newsletter', 6), settings: { ...createDefaultSection('newsletter', 6).settings, title: 'Join Our Community' } },
      ],
      product: [
        { ...createDefaultSection('related-products', 0), settings: { title: 'Complete The Look', limit: 4, padding: 'medium' } },
        { ...createDefaultSection('upsells', 1), enabled: true, settings: { title: 'You May Also Like', padding: 'medium' } },
      ],
      collection: [
        { ...createDefaultSection('promo-banner', 0), enabled: false },
      ],
    },
    electronics: {
      homepage: [
        { ...createDefaultSection('hero', 0), settings: { ...createDefaultSection('hero', 0).settings, height: 'large', overlayOpacity: 40 } },
        { ...createDefaultSection('flash-deals', 1), enabled: true, settings: { title: "Today's Deals", subtitle: 'Limited time offers on top tech', padding: 'medium' } },
        { ...createDefaultSection('category-carousel', 2), enabled: true, settings: { title: 'Shop by Category', padding: 'medium' } },
        { ...createDefaultSection('featured-products', 3), settings: { ...createDefaultSection('featured-products', 3).settings, title: 'Best Sellers', columns: 4, limit: 8 } },
        { ...createDefaultSection('promo-banners-grid', 4), enabled: true, settings: { columns: 3, padding: 'medium' } },
        { ...createDefaultSection('product-carousel', 5), settings: { ...createDefaultSection('product-carousel', 5).settings, title: 'New Arrivals' } },
        { ...createDefaultSection('trust-badges', 6), enabled: true },
        { ...createDefaultSection('newsletter', 7), settings: { ...createDefaultSection('newsletter', 7).settings, title: 'Get Tech Updates' } },
      ],
      product: [
        { ...createDefaultSection('related-products', 0), settings: { title: 'Compare Similar Products', limit: 4, padding: 'medium' } },
        { ...createDefaultSection('upsells', 1), enabled: true, settings: { title: 'Frequently Bought Together', padding: 'medium' } },
      ],
      collection: [
        { ...createDefaultSection('promo-banner', 0), enabled: true },
        { ...createDefaultSection('trust-badges', 1), enabled: true },
      ],
    },
    beauty: {
      homepage: [
        { ...createDefaultSection('hero', 0), settings: { ...createDefaultSection('hero', 0).settings, height: 'large', overlayOpacity: 15 } },
        { ...createDefaultSection('category-grid', 1), settings: { ...createDefaultSection('category-grid', 1).settings, title: 'Shop by Concern', columns: 4 } },
        { ...createDefaultSection('featured-products', 2), settings: { ...createDefaultSection('featured-products', 2).settings, title: 'Bestsellers', columns: 4, limit: 8 } },
        { ...createDefaultSection('video-embed', 3), enabled: true, settings: { title: 'How To Apply', aspectRatio: '16:9', padding: 'medium' } },
        { ...createDefaultSection('product-carousel', 4), settings: { ...createDefaultSection('product-carousel', 4).settings, title: 'New In' } },
        { ...createDefaultSection('testimonials', 5), enabled: true, settings: { ...createDefaultSection('testimonials', 5).settings, title: 'What Our Customers Say' } },
        { ...createDefaultSection('instagram-feed', 6), enabled: true, settings: { title: '#BeautyRoutine', columns: 6, padding: 'medium' } },
        { ...createDefaultSection('newsletter', 7), settings: { ...createDefaultSection('newsletter', 7).settings, title: 'Beauty Tips & Offers' } },
      ],
      product: [
        { ...createDefaultSection('related-products', 0), settings: { title: 'Complete Your Routine', limit: 4, padding: 'medium' } },
        { ...createDefaultSection('testimonials', 1), enabled: true, settings: { title: 'Customer Reviews', padding: 'medium' } },
      ],
      collection: [
        { ...createDefaultSection('promo-banner', 0), enabled: false },
      ],
    },
    grocery: {
      homepage: [
        { ...createDefaultSection('marquee-banner', 0), enabled: true, settings: { text: 'Free Delivery on Orders Over $50 • Fresh Produce Daily • Same Day Delivery', speed: 30, padding: 'none' } },
        { ...createDefaultSection('hero', 1), settings: { ...createDefaultSection('hero', 1).settings, height: 'medium', overlayOpacity: 30 } },
        { ...createDefaultSection('category-carousel', 2), enabled: true, settings: { title: 'Shop by Aisle', padding: 'medium' } },
        { ...createDefaultSection('flash-deals', 3), enabled: true, settings: { title: 'Daily Deals', subtitle: 'Fresh picks at special prices', padding: 'medium' } },
        { ...createDefaultSection('featured-products', 4), settings: { ...createDefaultSection('featured-products', 4).settings, title: 'Weekly Specials', columns: 5, limit: 10 } },
        { ...createDefaultSection('promo-banners-grid', 5), enabled: true, settings: { columns: 2, padding: 'medium' } },
        { ...createDefaultSection('product-grid', 6), settings: { ...createDefaultSection('product-grid', 6).settings, title: 'Popular Items', columns: 5, limit: 15 } },
        { ...createDefaultSection('trust-badges', 7), enabled: true },
        { ...createDefaultSection('newsletter', 8), settings: { ...createDefaultSection('newsletter', 8).settings, title: 'Get Weekly Deals' } },
      ],
      product: [
        { ...createDefaultSection('related-products', 0), settings: { title: 'Frequently Bought Together', limit: 6, padding: 'medium' } },
      ],
      collection: [
        { ...createDefaultSection('promo-banner', 0), enabled: true },
      ],
    },
    home: {
      homepage: [
        { ...createDefaultSection('hero', 0), settings: { ...createDefaultSection('hero', 0).settings, height: 'full', overlayOpacity: 10, textAlign: 'left' } },
        { ...createDefaultSection('category-grid', 1), settings: { ...createDefaultSection('category-grid', 1).settings, title: 'Shop by Room', columns: 3 } },
        { ...createDefaultSection('featured-products', 2), settings: { ...createDefaultSection('featured-products', 2).settings, title: 'Featured Pieces', columns: 3, limit: 6 } },
        { ...createDefaultSection('image-gallery', 3), enabled: true, settings: { title: 'Inspiration', columns: 3, padding: 'large' } },
        { ...createDefaultSection('promo-banner', 4), enabled: true, settings: { height: 'large', padding: 'none' } },
        { ...createDefaultSection('product-carousel', 5), settings: { ...createDefaultSection('product-carousel', 5).settings, title: 'New Collection' } },
        { ...createDefaultSection('testimonials', 6), enabled: true },
        { ...createDefaultSection('newsletter', 7), settings: { ...createDefaultSection('newsletter', 7).settings, title: 'Interior Inspiration' } },
      ],
      product: [
        { ...createDefaultSection('related-products', 0), settings: { title: 'Complete The Room', limit: 4, padding: 'medium' } },
        { ...createDefaultSection('image-gallery', 1), enabled: true, settings: { title: 'In Your Home', padding: 'medium' } },
      ],
      collection: [
        { ...createDefaultSection('promo-banner', 0), enabled: false },
      ],
    },
    jewelry: {
      homepage: [
        { ...createDefaultSection('hero', 0), settings: { ...createDefaultSection('hero', 0).settings, height: 'full', overlayOpacity: 40 } },
        { ...createDefaultSection('featured-products', 1), settings: { ...createDefaultSection('featured-products', 1).settings, title: 'Signature Collection', columns: 3, limit: 6 } },
        { ...createDefaultSection('video-embed', 2), enabled: true, settings: { title: 'Craftsmanship', aspectRatio: '21:9', padding: 'large' } },
        { ...createDefaultSection('category-grid', 3), settings: { ...createDefaultSection('category-grid', 3).settings, title: 'Collections', columns: 3 } },
        { ...createDefaultSection('promo-banner', 4), enabled: true },
        { ...createDefaultSection('product-carousel', 5), settings: { ...createDefaultSection('product-carousel', 5).settings, title: 'New Arrivals' } },
        { ...createDefaultSection('testimonials', 6), enabled: true, settings: { ...createDefaultSection('testimonials', 6).settings, title: 'Client Stories' } },
        { ...createDefaultSection('newsletter', 7), settings: { ...createDefaultSection('newsletter', 7).settings, title: 'Exclusive Access' } },
      ],
      product: [
        { ...createDefaultSection('related-products', 0), settings: { title: 'Complete The Set', limit: 3, padding: 'large' } },
      ],
      collection: [
        { ...createDefaultSection('promo-banner', 0), enabled: false },
      ],
    },
    general: {
      homepage: [
        { ...createDefaultSection('marquee-banner', 0), enabled: true, settings: { text: 'Free Shipping on Orders Over $75 • Easy Returns • 24/7 Support', speed: 30, padding: 'none' } },
        { ...createDefaultSection('hero', 1), settings: { ...createDefaultSection('hero', 1).settings, height: 'large', overlayOpacity: 40 } },
        { ...createDefaultSection('category-carousel', 2), enabled: true, settings: { title: 'Shop by Department', padding: 'medium' } },
        { ...createDefaultSection('flash-deals', 3), enabled: true, settings: { title: "Today's Deals", padding: 'medium' } },
        { ...createDefaultSection('featured-products', 4), settings: { ...createDefaultSection('featured-products', 4).settings, title: 'Top Picks', columns: 4, limit: 8 } },
        { ...createDefaultSection('promo-banners-grid', 5), enabled: true, settings: { columns: 3, padding: 'medium' } },
        { ...createDefaultSection('product-carousel', 6), settings: { ...createDefaultSection('product-carousel', 6).settings, title: 'Trending' } },
        { ...createDefaultSection('testimonials', 7), enabled: true },
        { ...createDefaultSection('trust-badges', 8), enabled: true },
        { ...createDefaultSection('newsletter', 9), settings: { ...createDefaultSection('newsletter', 9).settings, title: 'Stay Updated' } },
      ],
      product: [
        { ...createDefaultSection('related-products', 0), settings: { title: 'Related Products', limit: 4, padding: 'medium' } },
        { ...createDefaultSection('upsells', 1), enabled: true, settings: { title: 'You May Also Like', padding: 'medium' } },
      ],
      collection: [
        { ...createDefaultSection('promo-banner', 0), enabled: true },
        { ...createDefaultSection('trust-badges', 1), enabled: true },
      ],
    },
  };

  const industryConfig = industrySections[themeId] || industrySections.general;
  
  let sections: SectionConfig[] = [];
  
  if (type === 'homepage') {
    sections = industryConfig.homepage;
  } else if (type === 'product') {
    sections = industryConfig.product;
  } else if (type === 'collection') {
    sections = industryConfig.collection;
  }

  return {
    id: `${type}-${Date.now()}`,
    name: type.charAt(0).toUpperCase() + type.slice(1),
    slug: type,
    type,
    sections,
    lastUpdated: now,
  };
}

// Create full theme builder config
export function createDefaultThemeBuilderConfig(themeId: BusinessTheme): ThemeBuilderConfig {
  const theme = businessThemes[themeId];
  
  return {
    themeId,
    branding: {
      colors: { ...theme.colors },
      typography: { ...theme.typography },
      layout: { ...theme.layout },
    },
    pages: {
      homepage: createDefaultPageConfig('homepage', themeId),
      product: createDefaultPageConfig('product', themeId),
      collection: createDefaultPageConfig('collection', themeId),
      cart: createDefaultPageConfig('custom', themeId),
      custom: [],
    },
    features: {
      reviews: true,
      wishlist: true,
      compare: false,
      quickView: true,
      sizeGuide: true,
      stockAlerts: true,
      relatedProducts: true,
      recentlyViewed: true,
      trustBadges: true,
      stickyAddToCart: true,
      currencySelector: false,
      languageSelector: false,
      darkMode: false,
    },
    customCSS: '',
  };
}

// Apply theme to document
export function applyThemeStyles(config: ThemeBuilderConfig) {
  const root = document.documentElement;
  const { colors, typography, layout } = config.branding;

  // Colors
  Object.entries(colors).forEach(([key, value]) => {
    const cssKey = key.replace(/([A-Z])/g, '-$1').toLowerCase();
    root.style.setProperty(`--${cssKey}`, value);
  });

  // Typography - load fonts
  const fontsToLoad = [typography.displayFont, typography.bodyFont].filter(Boolean);
  const link = document.createElement('link');
  link.href = `https://fonts.googleapis.com/css2?family=${fontsToLoad.map(f => f.replace(/\s+/g, '+')).join('&family=')}&display=swap`;
  link.rel = 'stylesheet';
  if (!document.querySelector(`link[href="${link.href}"]`)) {
    document.head.appendChild(link);
  }

  root.style.setProperty('--font-display', `"${typography.displayFont}", serif`);
  root.style.setProperty('--font-body', `"${typography.bodyFont}", sans-serif`);
}
