// Production Themes - Electronics Category
// Cloned from: Amazon, B&H Photo, Newegg, Apple, Best Buy

import { ProductionTheme } from '../types';
import { createDefaultLayouts } from '../utils';

// Electronics Newegg - Cloned from newegg.com
// Key patterns: Blue/orange color scheme, sidebar category nav, 
// large hero deals carousel, percentage-off badges, combo deals
export const electronicsNewegg: ProductionTheme = {
  id: 'electronics-newegg',
  name: 'Newegg Tech',
  description: 'Professional tech retail with sidebar navigation and deal-focused layout',
  category: 'electronics',
  version: '2.0.0',
  isDefault: true,
  isPremium: false,
  thumbnail: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200',
    'https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=1200',
  ],
  inspirations: ['Newegg', 'Micro Center', 'B&H Photo', 'Adorama'],
  
  tokens: {
    colors: {
      // Newegg uses dark blue with bright orange accents
      primary: '220 85% 45%', // Newegg blue
      primaryForeground: '0 0% 100%',
      secondary: '210 20% 96%', // Light blue-gray bg
      secondaryForeground: '220 70% 20%',
      accent: '32 100% 50%', // Newegg orange
      accentForeground: '0 0% 0%',
      background: '210 20% 96%', // Slight blue tint
      foreground: '220 25% 15%',
      card: '0 0% 100%',
      cardForeground: '220 25% 15%',
      muted: '210 15% 94%',
      mutedForeground: '220 15% 45%',
      border: '210 15% 88%',
      input: '0 0% 100%',
      ring: '220 85% 45%',
      success: '142 76% 36%',
      warning: '38 92% 50%',
      error: '0 72% 51%',
      info: '199 89% 48%',
      highlight: '32 100% 92%', // Light orange
      subtle: '210 15% 98%',
    },
    typography: {
      displayFont: '"Roboto", "Arial", sans-serif',
      headingFont: '"Roboto", "Arial", sans-serif',
      bodyFont: '"Roboto", "Arial", sans-serif',
      monoFont: '"Roboto Mono", monospace',
      letterSpacing: {
        tight: '-0.01em',
        normal: '0',
        wide: '0.01em',
        wider: '0.02em',
      },
    },
    layout: {
      containerMaxWidth: '1600px',
      sectionPadding: '24px',
      gridGap: '12px',
      borderRadius: {
        none: '0',
        sm: '4px',
        md: '6px',
        lg: '8px',
        xl: '12px',
        full: '9999px',
      },
    },
  },
  
  features: {
    stickyHeader: true,
    transparentHeader: false,
    megaMenu: true,
    searchStyle: 'inline',
    quickView: true,
    wishlist: true,
    compare: true,
    productZoom: true,
    stickyAddToCart: true,
    productGridColumns: 4,
    infiniteScroll: true,
    reviews: true,
    socialShare: false,
    whatsappSupport: false,
    aiRecommendations: true,
  },
  
  pages: createDefaultLayouts('electronics-newegg'),
};

// Electronics Apple - Cloned from apple.com
// Key patterns: Clean white, product-focused, minimal navigation,
// large product imagery, smooth animations, storytelling
export const electronicsApple: ProductionTheme = {
  id: 'electronics-apple',
  name: 'Apple Clean',
  description: 'Premium minimalist design with product-focused storytelling',
  category: 'electronics',
  version: '2.0.0',
  isDefault: false,
  isPremium: true,
  thumbnail: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=1200',
    'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=1200',
  ],
  inspirations: ['Apple', 'Samsung', 'Sony', 'Bose'],
  
  tokens: {
    colors: {
      // Apple uses clean whites and grays with blue accent
      primary: '213 100% 50%', // Apple blue
      primaryForeground: '0 0% 100%',
      secondary: '0 0% 97%',
      secondaryForeground: '0 0% 12%',
      accent: '213 100% 50%',
      accentForeground: '0 0% 100%',
      background: '0 0% 100%',
      foreground: '0 0% 12%',
      card: '0 0% 100%',
      cardForeground: '0 0% 12%',
      muted: '0 0% 97%',
      mutedForeground: '0 0% 50%',
      border: '0 0% 92%',
      input: '0 0% 97%',
      ring: '213 100% 50%',
      success: '142 70% 40%',
      warning: '38 90% 50%',
      error: '0 75% 55%',
      info: '213 100% 55%',
      highlight: '213 80% 97%',
      subtle: '0 0% 99%',
    },
    typography: {
      displayFont: '"SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif',
      headingFont: '"SF Pro Display", -apple-system, BlinkMacSystemFont, sans-serif',
      bodyFont: '"SF Pro Text", -apple-system, BlinkMacSystemFont, sans-serif',
      monoFont: '"SF Mono", "Monaco", monospace',
      letterSpacing: {
        tight: '-0.02em',
        normal: '0',
        wide: '0.02em',
        wider: '0.04em',
      },
    },
    layout: {
      containerMaxWidth: '980px', // Apple uses narrow containers
      sectionPadding: '80px',
      gridGap: '30px',
      borderRadius: {
        none: '0',
        sm: '8px',
        md: '12px',
        lg: '18px',
        xl: '24px',
        full: '9999px',
      },
    },
  },
  
  features: {
    stickyHeader: true,
    transparentHeader: true,
    megaMenu: true,
    searchStyle: 'modal',
    quickView: false,
    wishlist: false,
    compare: false,
    productZoom: true,
    stickyAddToCart: false,
    productGridColumns: 3,
    infiniteScroll: false,
    reviews: false, // Apple focuses on product, not reviews
    socialShare: false,
    whatsappSupport: false,
    aiRecommendations: true,
  },
  
  pages: createDefaultLayouts('electronics-apple'),
};

// Electronics Amazon - Cloned from amazon.com
// Key patterns: Dense information, deals everywhere, sidebar filters,
// robust search, trust badges, Prime messaging
export const electronicsAmazon: ProductionTheme = {
  id: 'electronics-amazon',
  name: 'Amazon Marketplace',
  description: 'Dense marketplace design with robust filtering and deal emphasis',
  category: 'electronics',
  version: '2.0.0',
  isDefault: false,
  isPremium: false,
  thumbnail: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=1200',
    'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200',
  ],
  inspirations: ['Amazon', 'eBay', 'Walmart', 'Target'],
  
  tokens: {
    colors: {
      // Amazon uses dark navy with orange/yellow accents
      primary: '210 50% 20%', // Amazon navy
      primaryForeground: '0 0% 100%',
      secondary: '45 30% 96%',
      secondaryForeground: '210 40% 15%',
      accent: '36 100% 50%', // Amazon orange
      accentForeground: '0 0% 0%',
      background: '0 0% 100%',
      foreground: '0 0% 10%',
      card: '0 0% 100%',
      cardForeground: '0 0% 10%',
      muted: '45 15% 95%',
      mutedForeground: '0 0% 45%',
      border: '45 10% 88%',
      input: '0 0% 100%',
      ring: '36 100% 50%',
      success: '142 70% 40%',
      warning: '36 100% 50%',
      error: '0 75% 55%',
      info: '199 85% 48%',
      highlight: '36 80% 92%',
      subtle: '45 20% 98%',
    },
    typography: {
      displayFont: '"Amazon Ember", Arial, sans-serif',
      headingFont: '"Amazon Ember", Arial, sans-serif',
      bodyFont: '"Amazon Ember", Arial, sans-serif',
      monoFont: '"Courier New", monospace',
      letterSpacing: {
        tight: '-0.01em',
        normal: '0',
        wide: '0.01em',
        wider: '0.02em',
      },
    },
    layout: {
      containerMaxWidth: '1500px',
      sectionPadding: '20px',
      gridGap: '14px',
      borderRadius: {
        none: '0',
        sm: '4px',
        md: '8px',
        lg: '10px',
        xl: '12px',
        full: '9999px',
      },
    },
  },
  
  features: {
    stickyHeader: true,
    transparentHeader: false,
    megaMenu: true,
    searchStyle: 'inline',
    quickView: true,
    wishlist: true,
    compare: true,
    productZoom: true,
    stickyAddToCart: true,
    productGridColumns: 4,
    infiniteScroll: true,
    reviews: true,
    socialShare: true,
    whatsappSupport: true,
    aiRecommendations: true,
  },
  
  pages: createDefaultLayouts('electronics-amazon'),
};

export const electronicsThemes = [electronicsNewegg, electronicsApple, electronicsAmazon];
