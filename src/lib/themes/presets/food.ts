// Production Themes - Food & Dining Category
// Inspired by: Thrive Market, Wild and the Moon, Erewhon, Blue Apron

import { ProductionTheme } from '../types';
import { createDefaultLayouts } from '../utils';

// Food Fresh - Inspired by Thrive Market, Whole Foods
export const foodFresh: ProductionTheme = {
  id: 'food-fresh',
  name: 'Food Fresh',
  description: 'Clean, organic-inspired design with fresh green accents and natural feel',
  category: 'food',
  version: '1.0.0',
  isDefault: true,
  isPremium: false,
  thumbnail: 'https://images.unsplash.com/photo-1490818387583-1baba5e638af?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1490818387583-1baba5e638af?w=1200',
    'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=1200',
  ],
  inspirations: ['Thrive Market', 'Whole Foods', 'Erewhon', 'Imperfect Foods'],
  
  tokens: {
    colors: {
      primary: '142 60% 35%', // Fresh green
      primaryForeground: '0 0% 100%',
      secondary: '85 30% 96%',
      secondaryForeground: '142 40% 20%',
      accent: '32 90% 55%', // Warm orange
      accentForeground: '0 0% 100%',
      background: '60 30% 99%',
      foreground: '120 15% 15%',
      card: '0 0% 100%',
      cardForeground: '120 15% 15%',
      muted: '85 20% 96%',
      mutedForeground: '120 10% 45%',
      border: '85 15% 90%',
      input: '85 15% 95%',
      ring: '142 60% 35%',
      success: '142 65% 40%',
      warning: '38 90% 55%',
      error: '0 70% 55%',
      info: '200 70% 50%',
      highlight: '142 40% 94%',
      subtle: '85 20% 98%',
    },
    typography: {
      displayFont: '"Fraunces", Georgia, serif',
      headingFont: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif',
      bodyFont: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif',
      monoFont: '"JetBrains Mono", monospace',
      letterSpacing: {
        tight: '-0.02em',
        normal: '0',
        wide: '0.05em',
        wider: '0.1em',
      },
    },
    layout: {
      containerMaxWidth: '1400px',
      sectionPadding: '72px',
      gridGap: '24px',
      borderRadius: {
        none: '0',
        sm: '8px',
        md: '12px',
        lg: '16px',
        xl: '20px',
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
    whatsappSupport: true,
    aiRecommendations: true,
  },
  
  pages: createDefaultLayouts('food-fresh'),
};

// Food Artisan - Inspired by Wild and the Moon, Café Gratitude
export const foodArtisan: ProductionTheme = {
  id: 'food-artisan',
  name: 'Food Artisan',
  description: 'Warm, handcrafted feel with earthy tones and artisanal appeal',
  category: 'food',
  version: '1.0.0',
  isDefault: false,
  isPremium: false,
  thumbnail: 'https://images.unsplash.com/photo-1495147466023-ac5c588e2e94?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1495147466023-ac5c588e2e94?w=1200',
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200',
  ],
  inspirations: ['Wild and the Moon', 'Blue Hill', 'Chez Panisse', 'Tartine'],
  
  tokens: {
    colors: {
      primary: '28 55% 35%', // Warm brown
      primaryForeground: '0 0% 100%',
      secondary: '35 30% 95%',
      secondaryForeground: '28 40% 20%',
      accent: '160 45% 40%', // Sage green
      accentForeground: '0 0% 100%',
      background: '40 25% 98%',
      foreground: '28 30% 15%',
      card: '0 0% 100%',
      cardForeground: '28 30% 15%',
      muted: '35 20% 94%',
      mutedForeground: '28 15% 45%',
      border: '35 15% 88%',
      input: '35 15% 94%',
      ring: '28 55% 35%',
      success: '160 50% 40%',
      warning: '38 85% 50%',
      error: '0 65% 50%',
      info: '200 65% 50%',
      highlight: '28 35% 93%',
      subtle: '35 20% 97%',
    },
    typography: {
      displayFont: '"Libre Baskerville", Georgia, serif',
      headingFont: '"Work Sans", "Inter", system-ui, sans-serif',
      bodyFont: '"Work Sans", "Inter", system-ui, sans-serif',
      monoFont: '"JetBrains Mono", monospace',
      letterSpacing: {
        tight: '-0.01em',
        normal: '0',
        wide: '0.08em',
        wider: '0.15em',
      },
    },
    layout: {
      containerMaxWidth: '1320px',
      sectionPadding: '80px',
      gridGap: '28px',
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
    megaMenu: false,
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
  
  pages: createDefaultLayouts('food-artisan'),
};

// Food Modern - Inspired by Blue Apron, Sakara
export const foodModern: ProductionTheme = {
  id: 'food-modern',
  name: 'Food Modern',
  description: 'Clean, contemporary design with vibrant colors and modern aesthetics',
  category: 'food',
  version: '1.0.0',
  isDefault: false,
  isPremium: true,
  thumbnail: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1200',
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1200',
  ],
  inspirations: ['Blue Apron', 'Sakara Life', 'Daily Harvest', 'Splendid Spoon'],
  
  tokens: {
    colors: {
      primary: '210 85% 45%', // Bright blue
      primaryForeground: '0 0% 100%',
      secondary: '0 0% 97%',
      secondaryForeground: '210 60% 20%',
      accent: '350 80% 55%', // Coral pink
      accentForeground: '0 0% 100%',
      background: '0 0% 100%',
      foreground: '210 30% 15%',
      card: '0 0% 100%',
      cardForeground: '210 30% 15%',
      muted: '210 15% 96%',
      mutedForeground: '210 15% 45%',
      border: '210 12% 91%',
      input: '210 12% 95%',
      ring: '210 85% 45%',
      success: '160 60% 40%',
      warning: '38 90% 50%',
      error: '0 75% 55%',
      info: '210 85% 50%',
      highlight: '210 60% 95%',
      subtle: '210 15% 98%',
    },
    typography: {
      displayFont: '"Outfit", "Inter", system-ui, sans-serif',
      headingFont: '"Outfit", "Inter", system-ui, sans-serif',
      bodyFont: '"Inter", system-ui, sans-serif',
      monoFont: '"JetBrains Mono", monospace',
      letterSpacing: {
        tight: '-0.02em',
        normal: '0',
        wide: '0.04em',
        wider: '0.08em',
      },
    },
    layout: {
      containerMaxWidth: '1440px',
      sectionPadding: '64px',
      gridGap: '20px',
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
  
  pages: createDefaultLayouts('food-modern'),
};

export const foodThemes = [foodFresh, foodArtisan, foodModern];
