// Unified Theme Builder System
// 7 Industry-Specific E-commerce Themes
// Based on e-comets reference designs

export type BusinessTheme = 
  | 'health-beauty'
  | 'toys-baby'
  | 'food-beverages'
  | 'clothing-accessories'
  | 'jewelry-watches'
  | 'electronics-technology'
  | 'home-garden';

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
  previewImage?: string;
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

// 7 Professional Business Themes
export const businessThemes: Record<BusinessTheme, ThemeDefinition> = {
  // 1. Health & Beauty - Elegant, spa-like aesthetic
  // Inspired by: Sephora, Glossier, Aesop, The Ordinary
  'health-beauty': {
    id: 'health-beauty',
    name: 'Health & Beauty',
    icon: '✨',
    description: 'Elegant, clean design for skincare, cosmetics, wellness, and beauty brands',
    industry: 'Health & Beauty',
    inspiration: 'Sephora, Glossier, Aesop',
    colors: {
      primary: '346 77% 50%', // Rose pink
      primaryForeground: '0 0% 100%',
      secondary: '30 25% 90%', // Warm beige
      secondaryForeground: '30 10% 25%',
      accent: '30 60% 55%', // Gold/champagne
      accentForeground: '0 0% 10%',
      background: '30 20% 99%',
      foreground: '30 10% 10%',
      card: '0 0% 100%',
      cardForeground: '30 10% 15%',
      muted: '30 15% 95%',
      mutedForeground: '30 10% 45%',
      border: '30 15% 90%',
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
      borderRadius: 'medium',
      productCardStyle: 'editorial',
      gridColumns: 4,
    },
  },

  // 2. Toys & Baby Products - Playful yet premium
  // Inspired by: LEGO, Pottery Barn Kids, BuyBuy Baby, Hamleys
  'toys-baby': {
    id: 'toys-baby',
    name: 'Toys & Baby',
    icon: '🧸',
    description: 'Playful, colorful design for toys, games, and baby products',
    industry: 'Toys & Baby',
    inspiration: 'LEGO, BuyBuy Baby, Hamleys',
    colors: {
      primary: '199 89% 48%', // Sky blue
      primaryForeground: '0 0% 100%',
      secondary: '340 82% 95%', // Soft pink
      secondaryForeground: '340 40% 25%',
      accent: '38 92% 50%', // Sunny yellow
      accentForeground: '0 0% 10%',
      background: '210 40% 99%',
      foreground: '210 20% 20%',
      card: '0 0% 100%',
      cardForeground: '210 20% 20%',
      muted: '210 30% 96%',
      mutedForeground: '210 15% 45%',
      border: '210 25% 90%',
    },
    typography: {
      displayFont: 'Fredoka One',
      bodyFont: 'Nunito',
      headingWeight: '600',
      bodyWeight: '400',
      headingScale: 'large',
      letterSpacing: 'normal',
    },
    layout: {
      headerStyle: 'classic',
      footerStyle: 'mega',
      containerWidth: 'wide',
      sectionSpacing: 'normal',
      borderRadius: 'large',
      productCardStyle: 'detailed',
      gridColumns: 4,
    },
  },

  // 3. Food & Beverages - Fresh, organic, appetizing
  // Inspired by: Whole Foods, Thrive Market, Fresh Direct, Instacart
  'food-beverages': {
    id: 'food-beverages',
    name: 'Food & Beverages',
    icon: '🥗',
    description: 'Fresh, appetizing design for grocery stores, food brands, and restaurants',
    industry: 'Food & Beverages',
    inspiration: 'Whole Foods, Thrive Market',
    colors: {
      primary: '142 71% 35%', // Fresh green
      primaryForeground: '0 0% 100%',
      secondary: '38 50% 95%', // Warm cream
      secondaryForeground: '38 30% 20%',
      accent: '25 95% 53%', // Orange/appetizing
      accentForeground: '0 0% 100%',
      background: '40 33% 99%',
      foreground: '30 15% 15%',
      card: '0 0% 100%',
      cardForeground: '30 15% 15%',
      muted: '40 30% 96%',
      mutedForeground: '30 15% 45%',
      border: '40 25% 90%',
    },
    typography: {
      displayFont: 'Merriweather',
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

  // 4. Clothing & Accessories - Modern, minimal, fashion-forward
  // Inspired by: ZARA, H&M, ASOS, NET-A-PORTER
  'clothing-accessories': {
    id: 'clothing-accessories',
    name: 'Clothing & Accessories',
    icon: '👗',
    description: 'Clean, modern design for fashion, apparel, and accessories stores',
    industry: 'Clothing & Accessories',
    inspiration: 'ZARA, NET-A-PORTER, ASOS',
    colors: {
      primary: '0 0% 10%', // Near black
      primaryForeground: '0 0% 100%',
      secondary: '0 0% 96%', // Light gray
      secondaryForeground: '0 0% 15%',
      accent: '30 50% 50%', // Warm tan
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
      headerStyle: 'minimal',
      footerStyle: 'mega',
      containerWidth: 'wide',
      sectionSpacing: 'spacious',
      borderRadius: 'none',
      productCardStyle: 'minimal',
      gridColumns: 4,
    },
  },

  // 5. Jewelry & Watches - Ultra-luxury, dark elegance
  // Inspired by: Tiffany & Co, Cartier, Rolex, David Yurman
  'jewelry-watches': {
    id: 'jewelry-watches',
    name: 'Jewelry & Watches',
    icon: '💎',
    description: 'Ultra-premium dark design with gold accents for luxury jewelry and watches',
    industry: 'Jewelry & Watches',
    inspiration: 'Tiffany & Co, Cartier, Rolex',
    colors: {
      primary: '45 80% 45%', // Gold
      primaryForeground: '0 0% 5%',
      secondary: '0 0% 10%', // Dark gray
      secondaryForeground: '45 60% 85%',
      accent: '45 60% 60%', // Light gold
      accentForeground: '0 0% 5%',
      background: '0 0% 5%', // Near black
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

  // 6. Electronics & Technology - Tech-focused, modern
  // Inspired by: Apple, Best Buy, Newegg, B&H Photo
  'electronics-technology': {
    id: 'electronics-technology',
    name: 'Electronics & Technology',
    icon: '💻',
    description: 'Modern, tech-focused design with specs display and comparison features',
    industry: 'Electronics & Technology',
    inspiration: 'Apple, Best Buy, B&H Photo',
    colors: {
      primary: '217 91% 50%', // Tech blue
      primaryForeground: '0 0% 100%',
      secondary: '220 14% 96%', // Light gray
      secondaryForeground: '220 30% 15%',
      accent: '199 89% 48%', // Cyan/teal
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

  // 7. Home & Garden - Warm, natural, lifestyle
  // Inspired by: IKEA, West Elm, Pottery Barn, Wayfair
  'home-garden': {
    id: 'home-garden',
    name: 'Home & Garden',
    icon: '🏡',
    description: 'Warm, natural design for home decor, furniture, and garden products',
    industry: 'Home & Garden',
    inspiration: 'West Elm, Pottery Barn, Wayfair',
    colors: {
      primary: '30 35% 40%', // Warm brown
      primaryForeground: '0 0% 100%',
      secondary: '40 30% 95%', // Cream
      secondaryForeground: '30 20% 20%',
      accent: '142 40% 45%', // Sage green
      accentForeground: '0 0% 100%',
      background: '40 20% 98%',
      foreground: '30 15% 15%',
      card: '0 0% 100%',
      cardForeground: '30 15% 15%',
      muted: '40 20% 94%',
      mutedForeground: '30 10% 45%',
      border: '40 15% 88%',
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
      headerStyle: 'centered',
      footerStyle: 'mega',
      containerWidth: 'wide',
      sectionSpacing: 'spacious',
      borderRadius: 'small',
      productCardStyle: 'editorial',
      gridColumns: 4,
    },
  },
};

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
    'health-beauty': {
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
    'toys-baby': {
      homepage: [
        { ...createDefaultSection('hero', 0), settings: { ...createDefaultSection('hero', 0).settings, height: 'large', overlayOpacity: 20 } },
        { ...createDefaultSection('category-carousel', 1), enabled: true, settings: { title: 'Shop by Age', padding: 'medium' } },
        { ...createDefaultSection('featured-products', 2), settings: { ...createDefaultSection('featured-products', 2).settings, title: 'Popular Toys', columns: 4, limit: 8 } },
        { ...createDefaultSection('flash-deals', 3), enabled: true, settings: { title: 'Special Offers', padding: 'medium' } },
        { ...createDefaultSection('promo-banners-grid', 4), enabled: true, settings: { columns: 3, padding: 'medium' } },
        { ...createDefaultSection('product-carousel', 5), settings: { ...createDefaultSection('product-carousel', 5).settings, title: 'New Arrivals' } },
        { ...createDefaultSection('trust-badges', 6), enabled: true },
        { ...createDefaultSection('newsletter', 7), settings: { ...createDefaultSection('newsletter', 7).settings, title: 'Parenting Tips & Deals' } },
      ],
      product: [
        { ...createDefaultSection('related-products', 0), settings: { title: 'More Fun Toys', limit: 4, padding: 'medium' } },
      ],
      collection: [
        { ...createDefaultSection('promo-banner', 0), enabled: true },
      ],
    },
    'food-beverages': {
      homepage: [
        { ...createDefaultSection('marquee-banner', 0), enabled: true, settings: { text: 'Free Delivery on Orders Over $50 • Fresh Produce Daily • Same Day Delivery', speed: 30, padding: 'none' } },
        { ...createDefaultSection('hero', 1), settings: { ...createDefaultSection('hero', 1).settings, height: 'medium', overlayOpacity: 30 } },
        { ...createDefaultSection('category-carousel', 2), enabled: true, settings: { title: 'Shop by Category', padding: 'medium' } },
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
    'clothing-accessories': {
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
    'jewelry-watches': {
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
    'electronics-technology': {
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
    'home-garden': {
      homepage: [
        { ...createDefaultSection('hero', 0), settings: { ...createDefaultSection('hero', 0).settings, height: 'full', overlayOpacity: 10, textAlign: 'left' } },
        { ...createDefaultSection('category-grid', 1), settings: { ...createDefaultSection('category-grid', 1).settings, title: 'Shop by Room', columns: 3 } },
        { ...createDefaultSection('featured-products', 2), settings: { ...createDefaultSection('featured-products', 2).settings, title: 'Featured Pieces', columns: 4, limit: 8 } },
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
  };

  const industryConfig = industrySections[themeId] || industrySections['clothing-accessories'];
  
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

// Apply theme to storefront container only (not admin dashboard)
export function applyThemeStyles(config: ThemeBuilderConfig, containerId = 'storefront-root') {
  const container = document.getElementById(containerId);
  const { colors, typography, layout } = config.branding;

  // Build CSS variables
  const colorMappings: Record<string, string> = {
    primary: colors.primary,
    'primary-foreground': colors.primaryForeground,
    secondary: colors.secondary,
    'secondary-foreground': colors.secondaryForeground,
    accent: colors.accent,
    'accent-foreground': colors.accentForeground,
    background: colors.background,
    foreground: colors.foreground,
    card: colors.card,
    'card-foreground': colors.cardForeground,
    muted: colors.muted,
    'muted-foreground': colors.mutedForeground,
    border: colors.border,
    input: colors.border,
    ring: colors.primary,
    popover: colors.card,
    'popover-foreground': colors.cardForeground,
  };

  // Typography - load fonts with proper weights
  const fontsToLoad = [typography.displayFont, typography.bodyFont].filter(Boolean);
  const fontWeights = '300;400;500;600;700';
  const fontFamilies = fontsToLoad.map(f => `${f.replace(/\s+/g, '+')}:wght@${fontWeights}`).join('&family=');
  const fontUrl = `https://fonts.googleapis.com/css2?family=${fontFamilies}&display=swap`;
  
  // Check if storefront font link already exists
  const existingLink = document.querySelector(`link[data-storefront-fonts]`);
  if (existingLink && existingLink.getAttribute('href') !== fontUrl) {
    existingLink.remove();
  }
  
  if (!document.querySelector(`link[href="${fontUrl}"]`)) {
    const link = document.createElement('link');
    link.href = fontUrl;
    link.rel = 'stylesheet';
    link.setAttribute('data-storefront-fonts', 'true');
    document.head.appendChild(link);
  }

  // Letter spacing
  const letterSpacingMap: Record<string, string> = {
    tight: '-0.025em',
    normal: '0',
    wide: '0.05em',
  };
  
  // Heading scale
  const headingScaleMap: Record<string, string> = {
    compact: '1.1',
    normal: '1.25',
    large: '1.5',
    display: '1.75',
  };

  // Border radius
  const borderRadiusMap: Record<string, string> = {
    none: '0',
    small: '0.25rem',
    medium: '0.5rem',
    large: '1rem',
  };
  
  // Container width
  const containerWidthMap: Record<string, string> = {
    narrow: '1024px',
    standard: '1280px',
    wide: '1440px',
    full: '100%',
  };
  
  // Section spacing
  const sectionSpacingMap: Record<string, string> = {
    compact: '2rem',
    normal: '4rem',
    spacious: '6rem',
  };

  // Apply to container if found (scoped to storefront)
  if (container) {
    // Apply colors
    Object.entries(colorMappings).forEach(([key, value]) => {
      container.style.setProperty(`--${key}`, value);
    });

    // Apply typography
    container.style.setProperty('--font-display', `"${typography.displayFont}", serif`);
    container.style.setProperty('--font-body', `"${typography.bodyFont}", sans-serif`);
    container.style.setProperty('--font-heading-weight', typography.headingWeight);
    container.style.setProperty('--font-body-weight', typography.bodyWeight);
    container.style.setProperty('--letter-spacing', letterSpacingMap[typography.letterSpacing] || '0');
    container.style.setProperty('--heading-scale', headingScaleMap[typography.headingScale] || '1.25');

    // Apply layout
    container.style.setProperty('--radius', borderRadiusMap[layout.borderRadius] || '0.5rem');
    container.style.setProperty('--container-width', containerWidthMap[layout.containerWidth] || '1280px');
    container.style.setProperty('--section-spacing', sectionSpacingMap[layout.sectionSpacing] || '4rem');

    // Set font families on container
    container.style.fontFamily = `"${typography.bodyFont}", sans-serif`;
    container.style.backgroundColor = `hsl(${colors.background})`;
    container.style.color = `hsl(${colors.foreground})`;
  } else {
    // Fallback: inject scoped CSS into a style tag for the storefront class
    let styleEl = document.getElementById('storefront-theme-styles') as HTMLStyleElement;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'storefront-theme-styles';
      document.head.appendChild(styleEl);
    }

    const cssVars = Object.entries(colorMappings)
      .map(([key, value]) => `--${key}: ${value};`)
      .join('\n  ');

    styleEl.textContent = `
.storefront-themed {
  ${cssVars}
  --font-display: "${typography.displayFont}", serif;
  --font-body: "${typography.bodyFont}", sans-serif;
  --font-heading-weight: ${typography.headingWeight};
  --font-body-weight: ${typography.bodyWeight};
  --letter-spacing: ${letterSpacingMap[typography.letterSpacing] || '0'};
  --heading-scale: ${headingScaleMap[typography.headingScale] || '1.25'};
  --radius: ${borderRadiusMap[layout.borderRadius] || '0.5rem'};
  --container-width: ${containerWidthMap[layout.containerWidth] || '1280px'};
  --section-spacing: ${sectionSpacingMap[layout.sectionSpacing] || '4rem'};
  font-family: "${typography.bodyFont}", sans-serif;
  background-color: hsl(${colors.background});
  color: hsl(${colors.foreground});
}
.storefront-themed h1,
.storefront-themed h2,
.storefront-themed h3,
.storefront-themed h4,
.storefront-themed h5,
.storefront-themed h6 {
  font-family: "${typography.displayFont}", serif;
  font-weight: ${typography.headingWeight};
}
`;
  }
}

// Remove storefront theme styles (cleanup)
export function removeStorefrontThemeStyles() {
  const container = document.getElementById('storefront-root');
  if (container) {
    container.removeAttribute('style');
  }
  const styleEl = document.getElementById('storefront-theme-styles');
  if (styleEl) {
    styleEl.remove();
  }
  const fontLink = document.querySelector('link[data-storefront-fonts]');
  if (fontLink) {
    fontLink.remove();
  }
}

// Get theme by ID with fallback
export function getThemeById(themeId: BusinessTheme): ThemeDefinition {
  return businessThemes[themeId] || businessThemes['clothing-accessories'];
}
