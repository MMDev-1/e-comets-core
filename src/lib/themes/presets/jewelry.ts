// Production Themes - Jewelry Category
// Inspired by: Swarovski, Tiffany & Co., MVMT, Cartier, Bulgari

import { ProductionTheme } from '../types';
import { createDefaultLayouts } from '../utils';

// Jewelry Luxe - Inspired by Tiffany, Cartier
export const jewelryLuxe: ProductionTheme = {
  id: 'jewelry-luxe',
  name: 'Jewelry Luxe',
  description: 'Timeless elegance with refined typography and luxury aesthetics',
  category: 'jewelry',
  version: '1.0.0',
  isDefault: true,
  isPremium: false,
  thumbnail: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1200',
    'https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?w=1200',
  ],
  inspirations: ['Tiffany & Co.', 'Cartier', 'Bulgari', 'Van Cleef & Arpels'],
  
  tokens: {
    colors: {
      primary: '174 45% 35%', // Tiffany blue-inspired
      primaryForeground: '0 0% 100%',
      secondary: '30 25% 96%',
      secondaryForeground: '0 0% 12%',
      accent: '38 65% 50%', // Gold
      accentForeground: '0 0% 100%',
      background: '0 0% 100%',
      foreground: '0 0% 10%',
      card: '0 0% 100%',
      cardForeground: '0 0% 10%',
      muted: '30 15% 97%',
      mutedForeground: '0 0% 45%',
      border: '30 10% 92%',
      input: '30 10% 96%',
      ring: '174 45% 35%',
      success: '160 50% 35%',
      warning: '38 90% 50%',
      error: '0 70% 50%',
      info: '210 70% 50%',
      highlight: '174 30% 94%',
      subtle: '30 10% 98%',
    },
    typography: {
      displayFont: '"Cormorant Garamond", "Georgia", serif',
      headingFont: '"Inter", "Helvetica Neue", system-ui, sans-serif',
      bodyFont: '"Inter", "Helvetica Neue", system-ui, sans-serif',
      monoFont: '"JetBrains Mono", monospace',
      letterSpacing: {
        tight: '-0.01em',
        normal: '0',
        wide: '0.15em',
        wider: '0.25em',
      },
    },
    layout: {
      containerMaxWidth: '1400px',
      sectionPadding: '100px',
      gridGap: '32px',
      borderRadius: {
        none: '0',
        sm: '0',
        md: '2px',
        lg: '4px',
        xl: '6px',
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
    wishlist: true,
    compare: false,
    productZoom: true,
    stickyAddToCart: false,
    productGridColumns: 3,
    infiniteScroll: false,
    reviews: true,
    socialShare: true,
    whatsappSupport: true,
    aiRecommendations: true,
  },
  
  pages: createDefaultLayouts('jewelry-luxe'),
};

// Jewelry Modern - Inspired by MVMT, Mejuri
export const jewelryModern: ProductionTheme = {
  id: 'jewelry-modern',
  name: 'Jewelry Modern',
  description: 'Contemporary minimalist design with clean lines and modern appeal',
  category: 'jewelry',
  version: '1.0.0',
  isDefault: false,
  isPremium: false,
  thumbnail: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=1200',
    'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=1200',
  ],
  inspirations: ['MVMT', 'Mejuri', 'Ana Luisa', 'Missoma'],
  
  tokens: {
    colors: {
      primary: '0 0% 8%',
      primaryForeground: '0 0% 100%',
      secondary: '40 30% 97%',
      secondaryForeground: '0 0% 8%',
      accent: '30 60% 55%', // Rose gold
      accentForeground: '0 0% 100%',
      background: '40 20% 99%',
      foreground: '0 0% 8%',
      card: '0 0% 100%',
      cardForeground: '0 0% 8%',
      muted: '40 20% 97%',
      mutedForeground: '0 0% 45%',
      border: '40 15% 92%',
      input: '40 15% 96%',
      ring: '30 60% 55%',
      success: '160 45% 40%',
      warning: '38 85% 50%',
      error: '0 65% 50%',
      info: '210 65% 50%',
      highlight: '30 40% 95%',
      subtle: '40 20% 98%',
    },
    typography: {
      displayFont: '"DM Serif Display", Georgia, serif',
      headingFont: '"DM Sans", "Inter", system-ui, sans-serif',
      bodyFont: '"DM Sans", "Inter", system-ui, sans-serif',
      monoFont: '"JetBrains Mono", monospace',
      letterSpacing: {
        tight: '-0.02em',
        normal: '0',
        wide: '0.1em',
        wider: '0.2em',
      },
    },
    layout: {
      containerMaxWidth: '1320px',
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
    transparentHeader: false,
    megaMenu: true,
    searchStyle: 'inline',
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
  
  pages: createDefaultLayouts('jewelry-modern'),
};

// Jewelry Premium - Inspired by Swarovski, Bulgari
export const jewelryPremium: ProductionTheme = {
  id: 'jewelry-premium',
  name: 'Jewelry Premium',
  description: 'Opulent design with crystal-inspired sparkle and premium aesthetics',
  category: 'jewelry',
  version: '1.0.0',
  isDefault: false,
  isPremium: true,
  thumbnail: 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=1200',
    'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=1200',
  ],
  inspirations: ['Swarovski', 'Bulgari', 'Harry Winston', 'Chopard'],
  
  tokens: {
    colors: {
      primary: '260 30% 20%', // Deep purple
      primaryForeground: '0 0% 100%',
      secondary: '0 0% 95%',
      secondaryForeground: '260 30% 20%',
      accent: '45 90% 55%', // Bright gold
      accentForeground: '260 30% 15%',
      background: '0 0% 100%',
      foreground: '260 15% 15%',
      card: '0 0% 100%',
      cardForeground: '260 15% 15%',
      muted: '260 10% 97%',
      mutedForeground: '260 10% 45%',
      border: '260 8% 92%',
      input: '260 8% 96%',
      ring: '45 90% 55%',
      success: '160 50% 40%',
      warning: '38 90% 55%',
      error: '0 70% 55%',
      info: '210 70% 55%',
      highlight: '45 60% 95%',
      subtle: '260 8% 98%',
    },
    typography: {
      displayFont: '"Playfair Display", Georgia, serif',
      headingFont: '"Prata", Georgia, serif',
      bodyFont: '"Nunito Sans", "Inter", system-ui, sans-serif',
      monoFont: '"JetBrains Mono", monospace',
      letterSpacing: {
        tight: '-0.01em',
        normal: '0',
        wide: '0.12em',
        wider: '0.22em',
      },
    },
    layout: {
      containerMaxWidth: '1440px',
      sectionPadding: '96px',
      gridGap: '28px',
      borderRadius: {
        none: '0',
        sm: '2px',
        md: '4px',
        lg: '8px',
        xl: '12px',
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
    wishlist: true,
    compare: true,
    productZoom: true,
    stickyAddToCart: false,
    productGridColumns: 3,
    infiniteScroll: false,
    reviews: true,
    socialShare: true,
    whatsappSupport: true,
    aiRecommendations: true,
  },
  
  pages: createDefaultLayouts('jewelry-premium'),
};

export const jewelryThemes = [jewelryLuxe, jewelryModern, jewelryPremium];
