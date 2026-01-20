// Production Themes - Electronics Category
// Inspired by: Amazon, B&H Photo, Newegg, Apple, Best Buy

import { ProductionTheme } from '../types';
import { createDefaultLayouts } from '../utils';

// Electronics Modern - Inspired by Apple, Samsung
export const electronicsModern: ProductionTheme = {
  id: 'electronics-modern',
  name: 'Tech Modern',
  description: 'Clean, sleek design inspired by Apple Store with focus on product showcase',
  category: 'electronics',
  version: '1.0.0',
  isDefault: true,
  isPremium: false,
  thumbnail: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=1200',
    'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=1200',
  ],
  inspirations: ['Apple', 'Samsung', 'Sony'],
  
  tokens: {
    colors: {
      primary: '221 83% 53%',
      primaryForeground: '0 0% 100%',
      secondary: '220 13% 95%',
      secondaryForeground: '220 13% 20%',
      accent: '262 83% 58%',
      accentForeground: '0 0% 100%',
      background: '0 0% 100%',
      foreground: '220 13% 10%',
      card: '0 0% 100%',
      cardForeground: '220 13% 10%',
      muted: '220 13% 96%',
      mutedForeground: '220 13% 45%',
      border: '220 13% 91%',
      input: '220 13% 95%',
      ring: '221 83% 53%',
      success: '142 71% 45%',
      warning: '38 92% 50%',
      error: '0 84% 60%',
      info: '199 89% 48%',
      highlight: '221 83% 97%',
      subtle: '220 13% 98%',
    },
    typography: {
      displayFont: '"SF Pro Display", system-ui, sans-serif',
      headingFont: '"SF Pro Display", system-ui, sans-serif',
      bodyFont: '"SF Pro Text", system-ui, sans-serif',
      monoFont: '"SF Mono", monospace',
      letterSpacing: {
        tight: '-0.02em',
        normal: '0',
        wide: '0.02em',
        wider: '0.04em',
      },
    },
    layout: {
      containerMaxWidth: '1440px',
      sectionPadding: '80px',
      gridGap: '24px',
      borderRadius: {
        none: '0',
        sm: '8px',
        md: '12px',
        lg: '16px',
        xl: '24px',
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
  
  pages: createDefaultLayouts('electronics-modern'),
};

// Electronics Pro - Inspired by B&H Photo, Newegg
export const electronicsPro: ProductionTheme = {
  id: 'electronics-pro',
  name: 'Tech Pro',
  description: 'Professional tech retail with advanced filtering and comparison features',
  category: 'electronics',
  version: '1.0.0',
  isDefault: false,
  isPremium: false,
  thumbnail: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200',
    'https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=1200',
  ],
  inspirations: ['B&H Photo', 'Newegg', 'Micro Center'],
  
  tokens: {
    colors: {
      primary: '220 90% 45%',
      primaryForeground: '0 0% 100%',
      secondary: '220 10% 94%',
      secondaryForeground: '220 15% 15%',
      accent: '45 100% 50%',
      accentForeground: '0 0% 0%',
      background: '220 10% 98%',
      foreground: '220 15% 10%',
      card: '0 0% 100%',
      cardForeground: '220 15% 10%',
      muted: '220 10% 94%',
      mutedForeground: '220 10% 40%',
      border: '220 10% 88%',
      input: '0 0% 100%',
      ring: '220 90% 45%',
      success: '142 76% 36%',
      warning: '38 92% 50%',
      error: '0 72% 51%',
      info: '199 89% 48%',
      highlight: '45 100% 90%',
      subtle: '220 10% 97%',
    },
    typography: {
      displayFont: '"Roboto", system-ui, sans-serif',
      headingFont: '"Roboto", system-ui, sans-serif',
      bodyFont: '"Roboto", system-ui, sans-serif',
      monoFont: '"Roboto Mono", monospace',
      letterSpacing: {
        tight: '-0.01em',
        normal: '0',
        wide: '0.02em',
        wider: '0.04em',
      },
    },
    layout: {
      containerMaxWidth: '1600px',
      sectionPadding: '48px',
      gridGap: '16px',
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
    productGridColumns: 5,
    infiniteScroll: true,
    reviews: true,
    socialShare: true,
    whatsappSupport: true,
    aiRecommendations: true,
  },
  
  pages: createDefaultLayouts('electronics-pro'),
};

export const electronicsThemes = [electronicsModern, electronicsPro];
