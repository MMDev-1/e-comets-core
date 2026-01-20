// Production Themes - Beauty Category
// Inspired by: Sephora, Glossier, Charlotte Tilbury, Ulta

import { ProductionTheme } from '../types';
import { createDefaultLayouts } from '../utils';

// Beauty Glam - Inspired by Sephora, Charlotte Tilbury
export const beautyGlam: ProductionTheme = {
  id: 'beauty-glam',
  name: 'Beauty Glam',
  description: 'Luxurious, engaging design for premium beauty and cosmetics',
  category: 'beauty',
  version: '1.0.0',
  isDefault: true,
  isPremium: false,
  thumbnail: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1200',
    'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=1200',
  ],
  inspirations: ['Sephora', 'Charlotte Tilbury', 'MAC'],
  
  tokens: {
    colors: {
      primary: '345 80% 40%',
      primaryForeground: '0 0% 100%',
      secondary: '340 20% 96%',
      secondaryForeground: '345 60% 20%',
      accent: '340 80% 55%',
      accentForeground: '0 0% 100%',
      background: '0 0% 100%',
      foreground: '0 0% 10%',
      card: '0 0% 100%',
      cardForeground: '0 0% 10%',
      muted: '340 15% 96%',
      mutedForeground: '0 0% 45%',
      border: '340 15% 90%',
      input: '340 10% 97%',
      ring: '345 80% 40%',
      success: '160 50% 40%',
      warning: '35 90% 50%',
      error: '0 70% 50%',
      info: '210 70% 50%',
      highlight: '340 60% 95%',
      subtle: '340 10% 98%',
    },
    typography: {
      displayFont: '"Cormorant Garamond", Georgia, serif',
      headingFont: '"Montserrat", system-ui, sans-serif',
      bodyFont: '"Montserrat", system-ui, sans-serif',
      monoFont: '"JetBrains Mono", monospace',
      letterSpacing: {
        tight: '-0.01em',
        normal: '0',
        wide: '0.08em',
        wider: '0.15em',
      },
    },
    layout: {
      containerMaxWidth: '1400px',
      sectionPadding: '80px',
      gridGap: '24px',
      borderRadius: {
        none: '0',
        sm: '4px',
        md: '8px',
        lg: '12px',
        xl: '16px',
        full: '9999px',
      },
    },
  },
  
  features: {
    stickyHeader: true,
    transparentHeader: true,
    megaMenu: true,
    searchStyle: 'modal',
    quickView: true,
    wishlist: true,
    compare: false,
    productZoom: true,
    stickyAddToCart: true,
    productGridColumns: 4,
    infiniteScroll: true,
    reviews: true,
    socialShare: true,
    whatsappSupport: false,
    aiRecommendations: true,
  },
  
  pages: createDefaultLayouts('beauty-glam'),
};

// Beauty Clean - Inspired by Glossier, The Ordinary
export const beautyClean: ProductionTheme = {
  id: 'beauty-clean',
  name: 'Beauty Clean',
  description: 'Minimal, millennial-focused design for clean beauty brands',
  category: 'beauty',
  version: '1.0.0',
  isDefault: false,
  isPremium: false,
  thumbnail: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=1200',
    'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=1200',
  ],
  inspirations: ['Glossier', 'The Ordinary', 'Drunk Elephant'],
  
  tokens: {
    colors: {
      primary: '350 70% 60%',
      primaryForeground: '0 0% 100%',
      secondary: '350 30% 97%',
      secondaryForeground: '350 50% 20%',
      accent: '180 40% 50%',
      accentForeground: '0 0% 100%',
      background: '350 15% 99%',
      foreground: '350 30% 15%',
      card: '0 0% 100%',
      cardForeground: '350 30% 15%',
      muted: '350 20% 96%',
      mutedForeground: '350 10% 50%',
      border: '350 15% 92%',
      input: '0 0% 100%',
      ring: '350 70% 60%',
      success: '160 50% 45%',
      warning: '35 90% 50%',
      error: '0 70% 50%',
      info: '210 70% 50%',
      highlight: '350 40% 95%',
      subtle: '350 10% 98%',
    },
    typography: {
      displayFont: '"DM Sans", system-ui, sans-serif',
      headingFont: '"DM Sans", system-ui, sans-serif',
      bodyFont: '"DM Sans", system-ui, sans-serif',
      monoFont: '"DM Mono", monospace',
      letterSpacing: {
        tight: '-0.01em',
        normal: '0',
        wide: '0.03em',
        wider: '0.06em',
      },
    },
    layout: {
      containerMaxWidth: '1200px',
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
    megaMenu: false,
    searchStyle: 'dropdown',
    quickView: false,
    wishlist: true,
    compare: false,
    productZoom: true,
    stickyAddToCart: true,
    productGridColumns: 3,
    infiniteScroll: true,
    reviews: true,
    socialShare: true,
    whatsappSupport: false,
    aiRecommendations: true,
  },
  
  pages: createDefaultLayouts('beauty-clean'),
};

export const beautyThemes = [beautyGlam, beautyClean];
