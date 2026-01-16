// Professional Theme Configuration System
// Full merchant control over colors, typography, layouts, and components

export type ThemeLayoutId = 'blakely' | 'techgrid' | 'luxe' | 'organic' | 'nordic' | 'wellness' | 'playful';

export interface ThemeTypography {
  displayFont: string;
  bodyFont: string;
  headingWeight: '300' | '400' | '500' | '600' | '700';
  bodyWeight: '300' | '400' | '500';
  headingSizeScale: 'compact' | 'normal' | 'large' | 'display';
  bodySizeScale: 'small' | 'normal' | 'large';
  letterSpacing: 'tight' | 'normal' | 'wide' | 'extra-wide';
  lineHeight: 'tight' | 'normal' | 'relaxed';
}

export interface ThemeColors {
  // Primary brand colors
  primary: string;
  primaryForeground: string;
  // Secondary/accent
  secondary: string;
  secondaryForeground: string;
  accent: string;
  accentForeground: string;
  // Backgrounds
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  // UI elements
  muted: string;
  mutedForeground: string;
  border: string;
  input: string;
  ring: string;
  // Status
  destructive: string;
  destructiveForeground: string;
  success: string;
  successForeground: string;
}

export interface ThemeHeaderConfig {
  style: 'minimal' | 'classic' | 'centered-logo' | 'mega-menu' | 'split' | 'hamburger-only';
  sticky: boolean;
  transparent: boolean;
  showSearch: boolean;
  showCart: boolean;
  showWishlist: boolean;
  showAccount: boolean;
  announcementBar: boolean;
  announcementText: string;
  announcementLink: string;
  logoPosition: 'left' | 'center';
  menuPosition: 'left' | 'center' | 'right';
}

export interface ThemeHeroConfig {
  style: 'full-width' | 'split' | 'video' | 'slideshow' | 'minimal' | 'parallax' | 'kenburns';
  height: 'small' | 'medium' | 'large' | 'full';
  contentPosition: 'left' | 'center' | 'right';
  contentWidth: 'narrow' | 'medium' | 'wide';
  overlayOpacity: number;
  overlayColor: 'black' | 'white' | 'primary' | 'gradient';
  showBreadcrumb: boolean;
  animationType: 'fade' | 'slide' | 'zoom' | 'none';
}

export interface ThemeProductCardConfig {
  style: 'minimal' | 'detailed' | 'editorial' | 'overlay' | 'compact';
  imageRatio: '1:1' | '3:4' | '4:5' | '2:3' | '16:9';
  hoverEffect: 'zoom' | 'fade' | 'swap' | 'overlay' | 'lift' | 'none';
  showQuickView: boolean;
  showWishlist: boolean;
  showRating: boolean;
  showColorSwatches: boolean;
  showSizeOptions: boolean;
  showAddToCart: boolean;
  showCompare: boolean;
  badgeStyle: 'pill' | 'square' | 'ribbon' | 'corner';
  priceStyle: 'inline' | 'stacked' | 'prominent';
}

export interface ThemeProductPageConfig {
  galleryStyle: 'vertical-thumbnails' | 'horizontal-thumbnails' | 'dots' | 'slider' | 'grid';
  galleryPosition: 'left' | 'right';
  imageZoom: boolean;
  stickyAddToCart: boolean;
  showBreadcrumb: boolean;
  showSKU: boolean;
  showStock: boolean;
  showSizeGuide: boolean;
  tabsStyle: 'tabs' | 'accordion' | 'sections';
  showRelatedProducts: boolean;
  showRecentlyViewed: boolean;
  showReviews: boolean;
  quantityStyle: 'input' | 'buttons' | 'dropdown';
}

export interface ThemeCollectionConfig {
  gridColumns: 2 | 3 | 4 | 5;
  gridGap: 'tight' | 'normal' | 'wide';
  filterPosition: 'sidebar' | 'drawer' | 'top-bar';
  filterStyle: 'checkboxes' | 'buttons' | 'dropdowns';
  sortPosition: 'top-left' | 'top-right';
  pagination: 'numbered' | 'load-more' | 'infinite';
  showProductCount: boolean;
  quickView: boolean;
}

export interface ThemeCartConfig {
  style: 'drawer' | 'page' | 'dropdown';
  showThumbnails: boolean;
  showUpsells: boolean;
  showFreeShippingProgress: boolean;
  freeShippingThreshold: number;
  showDiscountField: boolean;
  showOrderNotes: boolean;
}

export interface ThemeFooterConfig {
  style: 'minimal' | 'standard' | 'mega' | 'centered';
  columns: 2 | 3 | 4;
  showNewsletter: boolean;
  showSocial: boolean;
  showPaymentIcons: boolean;
  showTrustBadges: boolean;
  showBackToTop: boolean;
  copyrightText: string;
}

export interface ThemeLayoutConfig {
  containerWidth: 'narrow' | 'standard' | 'wide' | 'full';
  sectionSpacing: 'compact' | 'normal' | 'spacious';
  borderRadius: 'none' | 'small' | 'medium' | 'large' | 'full';
  shadowStyle: 'none' | 'subtle' | 'medium' | 'dramatic';
  animationsEnabled: boolean;
  animationSpeed: 'fast' | 'normal' | 'slow';
}

export interface MerchantThemeConfig {
  // Identity
  id: string;
  name: string;
  layoutId: ThemeLayoutId;
  
  // Visual
  colors: ThemeColors;
  darkColors: ThemeColors;
  typography: ThemeTypography;
  layout: ThemeLayoutConfig;
  
  // Components
  header: ThemeHeaderConfig;
  hero: ThemeHeroConfig;
  productCard: ThemeProductCardConfig;
  productPage: ThemeProductPageConfig;
  collection: ThemeCollectionConfig;
  cart: ThemeCartConfig;
  footer: ThemeFooterConfig;
  
  // Feature toggles
  features: {
    darkModeToggle: boolean;
    currencySelector: boolean;
    languageSelector: boolean;
    compareProducts: boolean;
    wishlist: boolean;
    recentlyViewed: boolean;
    quickView: boolean;
    trustBadges: boolean;
    sizeGuide: boolean;
    stockAlerts: boolean;
    backInStockNotify: boolean;
  };
  
  // Custom CSS
  customCSS: string;
}

// Pre-built Professional Theme Layouts
export const themeLayouts: Record<ThemeLayoutId, Partial<MerchantThemeConfig>> = {
  // Fashion Theme - Inspired by BlakelyClothing.com
  blakely: {
    name: 'Blakely Fashion',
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
      input: '0 0% 90%',
      ring: '0 0% 0%',
      destructive: '0 84% 60%',
      destructiveForeground: '0 0% 100%',
      success: '142 76% 36%',
      successForeground: '0 0% 100%',
    },
    darkColors: {
      primary: '0 0% 100%',
      primaryForeground: '0 0% 0%',
      secondary: '0 0% 15%',
      secondaryForeground: '0 0% 95%',
      accent: '0 0% 85%',
      accentForeground: '0 0% 10%',
      background: '0 0% 5%',
      foreground: '0 0% 95%',
      card: '0 0% 10%',
      cardForeground: '0 0% 95%',
      muted: '0 0% 15%',
      mutedForeground: '0 0% 60%',
      border: '0 0% 20%',
      input: '0 0% 20%',
      ring: '0 0% 100%',
      destructive: '0 70% 50%',
      destructiveForeground: '0 0% 100%',
      success: '142 70% 45%',
      successForeground: '0 0% 100%',
    },
    typography: {
      displayFont: 'Playfair Display',
      bodyFont: 'Inter',
      headingWeight: '500',
      bodyWeight: '400',
      headingSizeScale: 'large',
      bodySizeScale: 'normal',
      letterSpacing: 'wide',
      lineHeight: 'relaxed',
    },
    layout: {
      containerWidth: 'wide',
      sectionSpacing: 'spacious',
      borderRadius: 'none',
      shadowStyle: 'subtle',
      animationsEnabled: true,
      animationSpeed: 'normal',
    },
    header: {
      style: 'centered-logo',
      sticky: true,
      transparent: false,
      showSearch: true,
      showCart: true,
      showWishlist: true,
      showAccount: true,
      announcementBar: true,
      announcementText: 'FREE SHIPPING ON ORDERS OVER $100',
      announcementLink: '/collections/all',
      logoPosition: 'center',
      menuPosition: 'center',
    },
    hero: {
      style: 'full-width',
      height: 'large',
      contentPosition: 'center',
      contentWidth: 'medium',
      overlayOpacity: 30,
      overlayColor: 'black',
      showBreadcrumb: false,
      animationType: 'fade',
    },
    productCard: {
      style: 'minimal',
      imageRatio: '3:4',
      hoverEffect: 'swap',
      showQuickView: true,
      showWishlist: true,
      showRating: false,
      showColorSwatches: true,
      showSizeOptions: false,
      showAddToCart: true,
      showCompare: false,
      badgeStyle: 'pill',
      priceStyle: 'inline',
    },
    productPage: {
      galleryStyle: 'vertical-thumbnails',
      galleryPosition: 'left',
      imageZoom: true,
      stickyAddToCart: true,
      showBreadcrumb: true,
      showSKU: false,
      showStock: true,
      showSizeGuide: true,
      tabsStyle: 'accordion',
      showRelatedProducts: true,
      showRecentlyViewed: true,
      showReviews: true,
      quantityStyle: 'buttons',
    },
    collection: {
      gridColumns: 4,
      gridGap: 'normal',
      filterPosition: 'drawer',
      filterStyle: 'checkboxes',
      sortPosition: 'top-right',
      pagination: 'load-more',
      showProductCount: true,
      quickView: true,
    },
    cart: {
      style: 'drawer',
      showThumbnails: true,
      showUpsells: true,
      showFreeShippingProgress: true,
      freeShippingThreshold: 100,
      showDiscountField: true,
      showOrderNotes: false,
    },
    footer: {
      style: 'mega',
      columns: 4,
      showNewsletter: true,
      showSocial: true,
      showPaymentIcons: true,
      showTrustBadges: true,
      showBackToTop: true,
      copyrightText: '© 2024 Your Store. All rights reserved.',
    },
    features: {
      darkModeToggle: false,
      currencySelector: true,
      languageSelector: false,
      compareProducts: false,
      wishlist: true,
      recentlyViewed: true,
      quickView: true,
      trustBadges: true,
      sizeGuide: true,
      stockAlerts: true,
      backInStockNotify: true,
    },
  },

  // Electronics Theme - TechGrid Pro
  techgrid: {
    name: 'TechGrid Pro',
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
      input: '220 15% 88%',
      ring: '217 91% 50%',
      destructive: '0 84% 60%',
      destructiveForeground: '0 0% 100%',
      success: '142 76% 36%',
      successForeground: '0 0% 100%',
    },
    darkColors: {
      primary: '217 91% 60%',
      primaryForeground: '220 50% 8%',
      secondary: '220 30% 12%',
      secondaryForeground: '220 15% 95%',
      accent: '199 89% 55%',
      accentForeground: '220 50% 8%',
      background: '220 30% 5%',
      foreground: '220 15% 95%',
      card: '220 30% 8%',
      cardForeground: '220 15% 95%',
      muted: '220 25% 12%',
      mutedForeground: '220 15% 55%',
      border: '220 25% 15%',
      input: '220 25% 18%',
      ring: '217 91% 60%',
      destructive: '0 70% 50%',
      destructiveForeground: '0 0% 100%',
      success: '142 70% 45%',
      successForeground: '0 0% 100%',
    },
    typography: {
      displayFont: 'Inter',
      bodyFont: 'Inter',
      headingWeight: '600',
      bodyWeight: '400',
      headingSizeScale: 'normal',
      bodySizeScale: 'normal',
      letterSpacing: 'tight',
      lineHeight: 'normal',
    },
    layout: {
      containerWidth: 'wide',
      sectionSpacing: 'normal',
      borderRadius: 'medium',
      shadowStyle: 'subtle',
      animationsEnabled: true,
      animationSpeed: 'fast',
    },
    header: {
      style: 'mega-menu',
      sticky: true,
      transparent: false,
      showSearch: true,
      showCart: true,
      showWishlist: true,
      showAccount: true,
      announcementBar: true,
      announcementText: '⚡ FLASH SALE: Up to 50% off electronics!',
      announcementLink: '/sale',
      logoPosition: 'left',
      menuPosition: 'center',
    },
    hero: {
      style: 'split',
      height: 'medium',
      contentPosition: 'left',
      contentWidth: 'medium',
      overlayOpacity: 0,
      overlayColor: 'black',
      showBreadcrumb: false,
      animationType: 'slide',
    },
    productCard: {
      style: 'detailed',
      imageRatio: '1:1',
      hoverEffect: 'zoom',
      showQuickView: true,
      showWishlist: true,
      showRating: true,
      showColorSwatches: true,
      showSizeOptions: false,
      showAddToCart: true,
      showCompare: true,
      badgeStyle: 'square',
      priceStyle: 'prominent',
    },
    productPage: {
      galleryStyle: 'horizontal-thumbnails',
      galleryPosition: 'left',
      imageZoom: true,
      stickyAddToCart: true,
      showBreadcrumb: true,
      showSKU: true,
      showStock: true,
      showSizeGuide: false,
      tabsStyle: 'tabs',
      showRelatedProducts: true,
      showRecentlyViewed: true,
      showReviews: true,
      quantityStyle: 'input',
    },
    collection: {
      gridColumns: 4,
      gridGap: 'normal',
      filterPosition: 'sidebar',
      filterStyle: 'checkboxes',
      sortPosition: 'top-right',
      pagination: 'numbered',
      showProductCount: true,
      quickView: true,
    },
    cart: {
      style: 'drawer',
      showThumbnails: true,
      showUpsells: true,
      showFreeShippingProgress: true,
      freeShippingThreshold: 150,
      showDiscountField: true,
      showOrderNotes: true,
    },
    footer: {
      style: 'standard',
      columns: 4,
      showNewsletter: true,
      showSocial: true,
      showPaymentIcons: true,
      showTrustBadges: true,
      showBackToTop: true,
      copyrightText: '© 2024 TechGrid. All rights reserved.',
    },
    features: {
      darkModeToggle: true,
      currencySelector: true,
      languageSelector: true,
      compareProducts: true,
      wishlist: true,
      recentlyViewed: true,
      quickView: true,
      trustBadges: true,
      sizeGuide: false,
      stockAlerts: true,
      backInStockNotify: true,
    },
  },

  // Beauty/Cosmetics Theme - Luxe
  luxe: {
    name: 'Luxe Beauty',
    colors: {
      primary: '346 77% 50%',
      primaryForeground: '0 0% 100%',
      secondary: '346 40% 95%',
      secondaryForeground: '346 60% 35%',
      accent: '38 75% 55%',
      accentForeground: '346 40% 15%',
      background: '20 30% 98%',
      foreground: '346 30% 15%',
      card: '0 0% 100%',
      cardForeground: '346 30% 15%',
      muted: '20 20% 94%',
      mutedForeground: '346 15% 45%',
      border: '20 20% 88%',
      input: '20 20% 88%',
      ring: '346 77% 50%',
      destructive: '0 84% 60%',
      destructiveForeground: '0 0% 100%',
      success: '152 70% 45%',
      successForeground: '0 0% 100%',
    },
    darkColors: {
      primary: '346 70% 60%',
      primaryForeground: '346 40% 10%',
      secondary: '346 25% 12%',
      secondaryForeground: '346 60% 75%',
      accent: '38 70% 60%',
      accentForeground: '0 0% 100%',
      background: '346 30% 6%',
      foreground: '20 20% 95%',
      card: '346 25% 10%',
      cardForeground: '20 20% 95%',
      muted: '346 20% 15%',
      mutedForeground: '346 15% 55%',
      border: '346 20% 18%',
      input: '346 20% 20%',
      ring: '346 70% 60%',
      destructive: '0 70% 50%',
      destructiveForeground: '0 0% 100%',
      success: '152 65% 50%',
      successForeground: '0 0% 100%',
    },
    typography: {
      displayFont: 'Cormorant Garamond',
      bodyFont: 'Jost',
      headingWeight: '400',
      bodyWeight: '400',
      headingSizeScale: 'display',
      bodySizeScale: 'normal',
      letterSpacing: 'normal',
      lineHeight: 'relaxed',
    },
    layout: {
      containerWidth: 'standard',
      sectionSpacing: 'spacious',
      borderRadius: 'large',
      shadowStyle: 'subtle',
      animationsEnabled: true,
      animationSpeed: 'slow',
    },
    header: {
      style: 'centered-logo',
      sticky: true,
      transparent: true,
      showSearch: true,
      showCart: true,
      showWishlist: true,
      showAccount: true,
      announcementBar: true,
      announcementText: '✨ Free gift with orders over $75',
      announcementLink: '/gift-with-purchase',
      logoPosition: 'center',
      menuPosition: 'center',
    },
    hero: {
      style: 'parallax',
      height: 'large',
      contentPosition: 'center',
      contentWidth: 'narrow',
      overlayOpacity: 20,
      overlayColor: 'gradient',
      showBreadcrumb: false,
      animationType: 'fade',
    },
    productCard: {
      style: 'editorial',
      imageRatio: '3:4',
      hoverEffect: 'fade',
      showQuickView: true,
      showWishlist: true,
      showRating: true,
      showColorSwatches: true,
      showSizeOptions: false,
      showAddToCart: true,
      showCompare: false,
      badgeStyle: 'pill',
      priceStyle: 'inline',
    },
    productPage: {
      galleryStyle: 'vertical-thumbnails',
      galleryPosition: 'left',
      imageZoom: true,
      stickyAddToCart: false,
      showBreadcrumb: true,
      showSKU: false,
      showStock: true,
      showSizeGuide: false,
      tabsStyle: 'accordion',
      showRelatedProducts: true,
      showRecentlyViewed: true,
      showReviews: true,
      quantityStyle: 'buttons',
    },
    collection: {
      gridColumns: 3,
      gridGap: 'wide',
      filterPosition: 'drawer',
      filterStyle: 'buttons',
      sortPosition: 'top-right',
      pagination: 'load-more',
      showProductCount: false,
      quickView: true,
    },
    cart: {
      style: 'drawer',
      showThumbnails: true,
      showUpsells: true,
      showFreeShippingProgress: true,
      freeShippingThreshold: 75,
      showDiscountField: true,
      showOrderNotes: true,
    },
    footer: {
      style: 'mega',
      columns: 4,
      showNewsletter: true,
      showSocial: true,
      showPaymentIcons: true,
      showTrustBadges: true,
      showBackToTop: true,
      copyrightText: '© 2024 Luxe Beauty. All rights reserved.',
    },
    features: {
      darkModeToggle: false,
      currencySelector: true,
      languageSelector: false,
      compareProducts: false,
      wishlist: true,
      recentlyViewed: true,
      quickView: true,
      trustBadges: true,
      sizeGuide: false,
      stockAlerts: true,
      backInStockNotify: true,
    },
  },

  // Food/Grocery Theme - Organic
  organic: {
    name: 'Organic Market',
    colors: {
      primary: '142 55% 40%',
      primaryForeground: '0 0% 100%',
      secondary: '142 40% 94%',
      secondaryForeground: '142 50% 30%',
      accent: '24 85% 55%',
      accentForeground: '0 0% 100%',
      background: '75 30% 97%',
      foreground: '142 30% 12%',
      card: '0 0% 100%',
      cardForeground: '142 30% 12%',
      muted: '75 20% 93%',
      mutedForeground: '142 15% 40%',
      border: '75 20% 86%',
      input: '75 20% 86%',
      ring: '142 55% 40%',
      destructive: '0 84% 60%',
      destructiveForeground: '0 0% 100%',
      success: '142 76% 36%',
      successForeground: '0 0% 100%',
    },
    darkColors: {
      primary: '142 50% 50%',
      primaryForeground: '142 40% 8%',
      secondary: '142 20% 11%',
      secondaryForeground: '142 50% 65%',
      accent: '24 80% 58%',
      accentForeground: '142 40% 8%',
      background: '142 25% 6%',
      foreground: '75 25% 94%',
      card: '142 20% 9%',
      cardForeground: '75 25% 94%',
      muted: '142 18% 13%',
      mutedForeground: '75 18% 55%',
      border: '142 18% 16%',
      input: '142 18% 18%',
      ring: '142 50% 50%',
      destructive: '0 70% 50%',
      destructiveForeground: '0 0% 100%',
      success: '142 70% 45%',
      successForeground: '0 0% 100%',
    },
    typography: {
      displayFont: 'DM Serif Display',
      bodyFont: 'DM Sans',
      headingWeight: '400',
      bodyWeight: '400',
      headingSizeScale: 'normal',
      bodySizeScale: 'normal',
      letterSpacing: 'normal',
      lineHeight: 'relaxed',
    },
    layout: {
      containerWidth: 'standard',
      sectionSpacing: 'normal',
      borderRadius: 'medium',
      shadowStyle: 'subtle',
      animationsEnabled: true,
      animationSpeed: 'normal',
    },
    header: {
      style: 'classic',
      sticky: true,
      transparent: false,
      showSearch: true,
      showCart: true,
      showWishlist: false,
      showAccount: true,
      announcementBar: true,
      announcementText: '🌿 Fresh deliveries every day! Order by 2pm for next-day delivery',
      announcementLink: '/delivery-info',
      logoPosition: 'left',
      menuPosition: 'center',
    },
    hero: {
      style: 'slideshow',
      height: 'medium',
      contentPosition: 'left',
      contentWidth: 'medium',
      overlayOpacity: 30,
      overlayColor: 'black',
      showBreadcrumb: false,
      animationType: 'slide',
    },
    productCard: {
      style: 'detailed',
      imageRatio: '1:1',
      hoverEffect: 'zoom',
      showQuickView: false,
      showWishlist: false,
      showRating: true,
      showColorSwatches: false,
      showSizeOptions: false,
      showAddToCart: true,
      showCompare: false,
      badgeStyle: 'ribbon',
      priceStyle: 'prominent',
    },
    productPage: {
      galleryStyle: 'horizontal-thumbnails',
      galleryPosition: 'left',
      imageZoom: true,
      stickyAddToCart: true,
      showBreadcrumb: true,
      showSKU: true,
      showStock: true,
      showSizeGuide: false,
      tabsStyle: 'tabs',
      showRelatedProducts: true,
      showRecentlyViewed: false,
      showReviews: true,
      quantityStyle: 'buttons',
    },
    collection: {
      gridColumns: 4,
      gridGap: 'normal',
      filterPosition: 'sidebar',
      filterStyle: 'checkboxes',
      sortPosition: 'top-right',
      pagination: 'infinite',
      showProductCount: true,
      quickView: false,
    },
    cart: {
      style: 'drawer',
      showThumbnails: true,
      showUpsells: true,
      showFreeShippingProgress: true,
      freeShippingThreshold: 50,
      showDiscountField: true,
      showOrderNotes: true,
    },
    footer: {
      style: 'standard',
      columns: 4,
      showNewsletter: true,
      showSocial: true,
      showPaymentIcons: true,
      showTrustBadges: true,
      showBackToTop: true,
      copyrightText: '© 2024 Organic Market. All rights reserved.',
    },
    features: {
      darkModeToggle: false,
      currencySelector: false,
      languageSelector: false,
      compareProducts: false,
      wishlist: false,
      recentlyViewed: false,
      quickView: false,
      trustBadges: true,
      sizeGuide: false,
      stockAlerts: true,
      backInStockNotify: true,
    },
  },

  // Home & Living Theme - Nordic
  nordic: {
    name: 'Nordic Home',
    colors: {
      primary: '160 35% 35%',
      primaryForeground: '0 0% 100%',
      secondary: '160 30% 94%',
      secondaryForeground: '160 35% 28%',
      accent: '35 50% 50%',
      accentForeground: '0 0% 100%',
      background: '48 30% 97%',
      foreground: '160 25% 12%',
      card: '0 0% 100%',
      cardForeground: '160 25% 12%',
      muted: '48 20% 93%',
      mutedForeground: '160 15% 42%',
      border: '48 20% 87%',
      input: '48 20% 87%',
      ring: '160 35% 35%',
      destructive: '0 84% 60%',
      destructiveForeground: '0 0% 100%',
      success: '142 76% 36%',
      successForeground: '0 0% 100%',
    },
    darkColors: {
      primary: '160 30% 48%',
      primaryForeground: '0 0% 100%',
      secondary: '160 18% 10%',
      secondaryForeground: '160 30% 65%',
      accent: '35 45% 52%',
      accentForeground: '0 0% 100%',
      background: '160 22% 5%',
      foreground: '48 20% 94%',
      card: '160 18% 8%',
      cardForeground: '48 20% 94%',
      muted: '160 15% 12%',
      mutedForeground: '48 15% 55%',
      border: '160 15% 15%',
      input: '160 15% 18%',
      ring: '160 30% 48%',
      destructive: '0 70% 50%',
      destructiveForeground: '0 0% 100%',
      success: '142 70% 45%',
      successForeground: '0 0% 100%',
    },
    typography: {
      displayFont: 'Libre Baskerville',
      bodyFont: 'Outfit',
      headingWeight: '400',
      bodyWeight: '400',
      headingSizeScale: 'large',
      bodySizeScale: 'normal',
      letterSpacing: 'normal',
      lineHeight: 'relaxed',
    },
    layout: {
      containerWidth: 'wide',
      sectionSpacing: 'spacious',
      borderRadius: 'small',
      shadowStyle: 'none',
      animationsEnabled: true,
      animationSpeed: 'slow',
    },
    header: {
      style: 'minimal',
      sticky: true,
      transparent: true,
      showSearch: true,
      showCart: true,
      showWishlist: true,
      showAccount: true,
      announcementBar: false,
      announcementText: '',
      announcementLink: '',
      logoPosition: 'left',
      menuPosition: 'right',
    },
    hero: {
      style: 'split',
      height: 'large',
      contentPosition: 'left',
      contentWidth: 'wide',
      overlayOpacity: 0,
      overlayColor: 'white',
      showBreadcrumb: false,
      animationType: 'fade',
    },
    productCard: {
      style: 'minimal',
      imageRatio: '4:5',
      hoverEffect: 'zoom',
      showQuickView: true,
      showWishlist: true,
      showRating: false,
      showColorSwatches: true,
      showSizeOptions: false,
      showAddToCart: false,
      showCompare: false,
      badgeStyle: 'pill',
      priceStyle: 'stacked',
    },
    productPage: {
      galleryStyle: 'grid',
      galleryPosition: 'left',
      imageZoom: true,
      stickyAddToCart: false,
      showBreadcrumb: true,
      showSKU: true,
      showStock: true,
      showSizeGuide: true,
      tabsStyle: 'sections',
      showRelatedProducts: true,
      showRecentlyViewed: true,
      showReviews: true,
      quantityStyle: 'buttons',
    },
    collection: {
      gridColumns: 3,
      gridGap: 'wide',
      filterPosition: 'top-bar',
      filterStyle: 'dropdowns',
      sortPosition: 'top-right',
      pagination: 'load-more',
      showProductCount: true,
      quickView: true,
    },
    cart: {
      style: 'page',
      showThumbnails: true,
      showUpsells: true,
      showFreeShippingProgress: true,
      freeShippingThreshold: 200,
      showDiscountField: true,
      showOrderNotes: true,
    },
    footer: {
      style: 'minimal',
      columns: 3,
      showNewsletter: true,
      showSocial: true,
      showPaymentIcons: true,
      showTrustBadges: false,
      showBackToTop: true,
      copyrightText: '© 2024 Nordic Home. All rights reserved.',
    },
    features: {
      darkModeToggle: true,
      currencySelector: true,
      languageSelector: true,
      compareProducts: true,
      wishlist: true,
      recentlyViewed: true,
      quickView: true,
      trustBadges: false,
      sizeGuide: true,
      stockAlerts: true,
      backInStockNotify: true,
    },
  },

  // Health & Wellness Theme
  wellness: {
    name: 'Wellness Studio',
    colors: {
      primary: '174 60% 40%',
      primaryForeground: '0 0% 100%',
      secondary: '174 35% 94%',
      secondaryForeground: '174 50% 32%',
      accent: '265 50% 60%',
      accentForeground: '0 0% 100%',
      background: '174 25% 98%',
      foreground: '174 30% 12%',
      card: '0 0% 100%',
      cardForeground: '174 30% 12%',
      muted: '174 18% 94%',
      mutedForeground: '174 15% 42%',
      border: '174 18% 88%',
      input: '174 18% 88%',
      ring: '174 60% 40%',
      destructive: '0 84% 60%',
      destructiveForeground: '0 0% 100%',
      success: '142 76% 36%',
      successForeground: '0 0% 100%',
    },
    darkColors: {
      primary: '174 55% 48%',
      primaryForeground: '174 40% 8%',
      secondary: '174 20% 10%',
      secondaryForeground: '174 50% 65%',
      accent: '265 45% 62%',
      accentForeground: '0 0% 100%',
      background: '174 25% 5%',
      foreground: '174 15% 94%',
      card: '174 20% 8%',
      cardForeground: '174 15% 94%',
      muted: '174 18% 12%',
      mutedForeground: '174 12% 55%',
      border: '174 18% 15%',
      input: '174 18% 18%',
      ring: '174 55% 48%',
      destructive: '0 70% 50%',
      destructiveForeground: '0 0% 100%',
      success: '142 70% 45%',
      successForeground: '0 0% 100%',
    },
    typography: {
      displayFont: 'Fraunces',
      bodyFont: 'Nunito Sans',
      headingWeight: '500',
      bodyWeight: '400',
      headingSizeScale: 'normal',
      bodySizeScale: 'normal',
      letterSpacing: 'normal',
      lineHeight: 'relaxed',
    },
    layout: {
      containerWidth: 'standard',
      sectionSpacing: 'spacious',
      borderRadius: 'large',
      shadowStyle: 'subtle',
      animationsEnabled: true,
      animationSpeed: 'slow',
    },
    header: {
      style: 'centered-logo',
      sticky: true,
      transparent: false,
      showSearch: true,
      showCart: true,
      showWishlist: true,
      showAccount: true,
      announcementBar: true,
      announcementText: '🧘 Subscribe & save 20% on your favorite wellness products',
      announcementLink: '/subscribe',
      logoPosition: 'center',
      menuPosition: 'center',
    },
    hero: {
      style: 'video',
      height: 'medium',
      contentPosition: 'center',
      contentWidth: 'narrow',
      overlayOpacity: 40,
      overlayColor: 'gradient',
      showBreadcrumb: false,
      animationType: 'fade',
    },
    productCard: {
      style: 'detailed',
      imageRatio: '1:1',
      hoverEffect: 'fade',
      showQuickView: true,
      showWishlist: true,
      showRating: true,
      showColorSwatches: false,
      showSizeOptions: true,
      showAddToCart: true,
      showCompare: false,
      badgeStyle: 'pill',
      priceStyle: 'inline',
    },
    productPage: {
      galleryStyle: 'vertical-thumbnails',
      galleryPosition: 'left',
      imageZoom: true,
      stickyAddToCart: true,
      showBreadcrumb: true,
      showSKU: false,
      showStock: true,
      showSizeGuide: true,
      tabsStyle: 'accordion',
      showRelatedProducts: true,
      showRecentlyViewed: true,
      showReviews: true,
      quantityStyle: 'buttons',
    },
    collection: {
      gridColumns: 3,
      gridGap: 'wide',
      filterPosition: 'drawer',
      filterStyle: 'buttons',
      sortPosition: 'top-right',
      pagination: 'load-more',
      showProductCount: true,
      quickView: true,
    },
    cart: {
      style: 'drawer',
      showThumbnails: true,
      showUpsells: true,
      showFreeShippingProgress: true,
      freeShippingThreshold: 75,
      showDiscountField: true,
      showOrderNotes: true,
    },
    footer: {
      style: 'mega',
      columns: 4,
      showNewsletter: true,
      showSocial: true,
      showPaymentIcons: true,
      showTrustBadges: true,
      showBackToTop: true,
      copyrightText: '© 2024 Wellness Studio. All rights reserved.',
    },
    features: {
      darkModeToggle: false,
      currencySelector: true,
      languageSelector: false,
      compareProducts: false,
      wishlist: true,
      recentlyViewed: true,
      quickView: true,
      trustBadges: true,
      sizeGuide: true,
      stockAlerts: true,
      backInStockNotify: true,
    },
  },

  // Kids & Toys Theme - Playful
  playful: {
    name: 'Playful Kids',
    colors: {
      primary: '263 70% 55%',
      primaryForeground: '0 0% 100%',
      secondary: '48 80% 95%',
      secondaryForeground: '263 60% 40%',
      accent: '48 95% 55%',
      accentForeground: '263 50% 20%',
      background: '263 30% 98%',
      foreground: '263 30% 15%',
      card: '0 0% 100%',
      cardForeground: '263 30% 15%',
      muted: '263 20% 94%',
      mutedForeground: '263 15% 42%',
      border: '263 18% 88%',
      input: '263 18% 88%',
      ring: '263 70% 55%',
      destructive: '0 84% 60%',
      destructiveForeground: '0 0% 100%',
      success: '142 76% 36%',
      successForeground: '0 0% 100%',
    },
    darkColors: {
      primary: '263 65% 62%',
      primaryForeground: '0 0% 100%',
      secondary: '263 22% 11%',
      secondaryForeground: '48 90% 65%',
      accent: '48 90% 58%',
      accentForeground: '263 50% 15%',
      background: '263 30% 6%',
      foreground: '48 30% 94%',
      card: '263 25% 9%',
      cardForeground: '48 30% 94%',
      muted: '263 20% 13%',
      mutedForeground: '48 22% 55%',
      border: '263 20% 16%',
      input: '263 20% 18%',
      ring: '263 65% 62%',
      destructive: '0 70% 50%',
      destructiveForeground: '0 0% 100%',
      success: '142 70% 45%',
      successForeground: '0 0% 100%',
    },
    typography: {
      displayFont: 'Poppins',
      bodyFont: 'Poppins',
      headingWeight: '600',
      bodyWeight: '400',
      headingSizeScale: 'large',
      bodySizeScale: 'normal',
      letterSpacing: 'normal',
      lineHeight: 'normal',
    },
    layout: {
      containerWidth: 'wide',
      sectionSpacing: 'normal',
      borderRadius: 'large',
      shadowStyle: 'medium',
      animationsEnabled: true,
      animationSpeed: 'fast',
    },
    header: {
      style: 'classic',
      sticky: true,
      transparent: false,
      showSearch: true,
      showCart: true,
      showWishlist: true,
      showAccount: true,
      announcementBar: true,
      announcementText: '🎁 Free gift wrapping on all orders! Perfect for birthdays!',
      announcementLink: '/gift-wrapping',
      logoPosition: 'left',
      menuPosition: 'center',
    },
    hero: {
      style: 'slideshow',
      height: 'medium',
      contentPosition: 'center',
      contentWidth: 'wide',
      overlayOpacity: 20,
      overlayColor: 'primary',
      showBreadcrumb: false,
      animationType: 'zoom',
    },
    productCard: {
      style: 'detailed',
      imageRatio: '1:1',
      hoverEffect: 'zoom',
      showQuickView: true,
      showWishlist: true,
      showRating: true,
      showColorSwatches: true,
      showSizeOptions: false,
      showAddToCart: true,
      showCompare: false,
      badgeStyle: 'ribbon',
      priceStyle: 'prominent',
    },
    productPage: {
      galleryStyle: 'horizontal-thumbnails',
      galleryPosition: 'left',
      imageZoom: true,
      stickyAddToCart: true,
      showBreadcrumb: true,
      showSKU: true,
      showStock: true,
      showSizeGuide: false,
      tabsStyle: 'tabs',
      showRelatedProducts: true,
      showRecentlyViewed: true,
      showReviews: true,
      quantityStyle: 'buttons',
    },
    collection: {
      gridColumns: 4,
      gridGap: 'normal',
      filterPosition: 'sidebar',
      filterStyle: 'buttons',
      sortPosition: 'top-right',
      pagination: 'infinite',
      showProductCount: true,
      quickView: true,
    },
    cart: {
      style: 'drawer',
      showThumbnails: true,
      showUpsells: true,
      showFreeShippingProgress: true,
      freeShippingThreshold: 50,
      showDiscountField: true,
      showOrderNotes: true,
    },
    footer: {
      style: 'standard',
      columns: 4,
      showNewsletter: true,
      showSocial: true,
      showPaymentIcons: true,
      showTrustBadges: true,
      showBackToTop: true,
      copyrightText: '© 2024 Playful Kids. All rights reserved.',
    },
    features: {
      darkModeToggle: false,
      currencySelector: true,
      languageSelector: false,
      compareProducts: false,
      wishlist: true,
      recentlyViewed: true,
      quickView: true,
      trustBadges: true,
      sizeGuide: false,
      stockAlerts: true,
      backInStockNotify: true,
    },
  },
};

// Helper to get default theme config
export function getDefaultMerchantThemeConfig(layoutId: ThemeLayoutId): MerchantThemeConfig {
  const layout = themeLayouts[layoutId];
  return {
    id: `theme-${Date.now()}`,
    name: layout.name || 'Custom Theme',
    layoutId,
    colors: layout.colors || themeLayouts.blakely.colors!,
    darkColors: layout.darkColors || themeLayouts.blakely.darkColors!,
    typography: layout.typography || themeLayouts.blakely.typography!,
    layout: layout.layout || themeLayouts.blakely.layout!,
    header: layout.header || themeLayouts.blakely.header!,
    hero: layout.hero || themeLayouts.blakely.hero!,
    productCard: layout.productCard || themeLayouts.blakely.productCard!,
    productPage: layout.productPage || themeLayouts.blakely.productPage!,
    collection: layout.collection || themeLayouts.blakely.collection!,
    cart: layout.cart || themeLayouts.blakely.cart!,
    footer: layout.footer || themeLayouts.blakely.footer!,
    features: layout.features || themeLayouts.blakely.features!,
    customCSS: '',
  } as MerchantThemeConfig;
}

// Apply theme config to storefront container (scoped, not affecting admin)
export function applyMerchantTheme(config: MerchantThemeConfig, isDark: boolean = false, containerId = 'storefront-root') {
  const colors = isDark ? config.darkColors : config.colors;
  const container = document.getElementById(containerId);
  
  // Apply typography - load fonts (fonts are global but only used where referenced)
  const { typography } = config;
  const displayFont = typography.displayFont.replace(/ /g, '+');
  const bodyFont = typography.bodyFont.replace(/ /g, '+');
  const fontsUrl = `https://fonts.googleapis.com/css2?family=${displayFont}:wght@300;400;500;600;700&family=${bodyFont}:wght@300;400;500;600;700&display=swap`;
  
  const existingFontLink = document.querySelector('link[data-storefront-fonts]');
  if (existingFontLink && existingFontLink.getAttribute('href') !== fontsUrl) {
    existingFontLink.remove();
  }
  
  if (!document.querySelector(`link[href="${fontsUrl}"]`)) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = fontsUrl;
    link.setAttribute('data-storefront-fonts', 'true');
    document.head.appendChild(link);
  }
  
  const radiusMap = { none: '0', small: '0.25rem', medium: '0.5rem', large: '1rem', full: '9999px' };
  
  if (container) {
    // Apply all color variables to container
    Object.entries(colors).forEach(([key, value]) => {
      const cssVar = key.replace(/([A-Z])/g, '-$1').toLowerCase();
      container.style.setProperty(`--${cssVar}`, value);
    });
    
    container.style.setProperty('--font-display', `"${typography.displayFont}", serif`);
    container.style.setProperty('--font-body', `"${typography.bodyFont}", sans-serif`);
    container.style.setProperty('--radius', radiusMap[config.layout.borderRadius]);
    container.style.fontFamily = `"${typography.bodyFont}", sans-serif`;
    container.style.backgroundColor = colors.background || '';
    container.style.color = colors.foreground || '';
    
    // Set data attributes on container
    container.setAttribute('data-theme-layout', config.layoutId);
    container.setAttribute('data-header-style', config.header.style);
    container.setAttribute('data-card-style', config.productCard.style);
    container.setAttribute('data-spacing', config.layout.sectionSpacing);
  } else {
    // Fallback: inject scoped CSS for .storefront-themed class
    let styleEl = document.getElementById('storefront-theme-styles') as HTMLStyleElement;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'storefront-theme-styles';
      document.head.appendChild(styleEl);
    }

    const cssVars = Object.entries(colors)
      .map(([key, value]) => {
        const cssVar = key.replace(/([A-Z])/g, '-$1').toLowerCase();
        return `--${cssVar}: ${value};`;
      })
      .join('\n  ');

    styleEl.textContent = `
.storefront-themed {
  ${cssVars}
  --font-display: "${typography.displayFont}", serif;
  --font-body: "${typography.bodyFont}", sans-serif;
  --radius: ${radiusMap[config.layout.borderRadius]};
  font-family: "${typography.bodyFont}", sans-serif;
  background-color: ${colors.background || 'inherit'};
  color: ${colors.foreground || 'inherit'};
}
.storefront-themed h1,
.storefront-themed h2,
.storefront-themed h3,
.storefront-themed h4,
.storefront-themed h5,
.storefront-themed h6 {
  font-family: "${typography.displayFont}", serif;
}
`;
  }
}
