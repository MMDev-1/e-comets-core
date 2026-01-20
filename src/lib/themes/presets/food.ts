// Production Themes - Food & Dining Category
// Cloned from: Thrive Market, Wild and the Moon

import { ProductionTheme } from '../types';
import { createDefaultLayouts } from '../utils';

// Thrive Market Clone - Clean organic marketplace with personalized navigation
export const foodThriveMarket: ProductionTheme = {
  id: 'food-thrive-market',
  name: 'Thrive Market',
  description: 'Clean organic marketplace with member benefits, personalized diet navigation, and wellness focus',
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
      // Thrive Market: Deep forest green primary, warm cream backgrounds
      primary: '158 67% 28%', // Deep forest green (#185C47)
      primaryForeground: '0 0% 100%',
      secondary: '45 45% 96%', // Warm cream
      secondaryForeground: '158 50% 18%',
      accent: '27 95% 55%', // Warm orange for CTAs
      accentForeground: '0 0% 100%',
      background: '48 40% 98%', // Warm off-white
      foreground: '158 35% 12%', // Dark green-tinted text
      card: '0 0% 100%',
      cardForeground: '158 35% 12%',
      muted: '48 25% 95%',
      mutedForeground: '158 15% 45%',
      border: '48 20% 90%',
      input: '48 20% 95%',
      ring: '158 67% 28%',
      success: '158 65% 35%',
      warning: '38 90% 55%',
      error: '0 70% 55%',
      info: '200 70% 50%',
      highlight: '158 45% 93%',
      subtle: '48 25% 97%',
    },
    typography: {
      // Thrive: Modern sans-serif with organic feel
      displayFont: '"Fraunces", Georgia, serif',
      headingFont: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif',
      bodyFont: '"Plus Jakarta Sans", "Inter", system-ui, sans-serif',
      monoFont: '"JetBrains Mono", monospace',
      letterSpacing: {
        tight: '-0.02em',
        normal: '0',
        wide: '0.04em',
        wider: '0.08em',
      },
    },
    layout: {
      containerMaxWidth: '1400px',
      sectionPadding: '64px',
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
    megaMenu: true, // Diet-based mega menu (Keto, Paleo, Vegan, etc.)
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
    aiRecommendations: true, // Personalized diet recommendations
  },
  
  pages: createDefaultLayouts('food-thrive-market'),
};

// Wild and the Moon Clone - Minimal premium organic concept
export const foodWildMoon: ProductionTheme = {
  id: 'food-wild-moon',
  name: 'Wild & Moon',
  description: 'Minimal premium organic concept with editorial photography and wellness lifestyle focus',
  category: 'food',
  version: '1.0.0',
  isDefault: false,
  isPremium: true,
  thumbnail: 'https://images.unsplash.com/photo-1495147466023-ac5c588e2e94?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1495147466023-ac5c588e2e94?w=1200',
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200',
  ],
  inspirations: ['Wild and the Moon', 'Erewhon', 'Moon Juice', 'Sakara Life'],
  
  tokens: {
    colors: {
      // Wild and the Moon: Earthy sage, sand, and terracotta palette
      primary: '145 25% 38%', // Sage green (#5B7A5D)
      primaryForeground: '0 0% 100%',
      secondary: '38 35% 94%', // Warm sand
      secondaryForeground: '145 30% 22%',
      accent: '18 55% 52%', // Terracotta
      accentForeground: '0 0% 100%',
      background: '42 30% 97%', // Warm cream
      foreground: '30 25% 18%', // Warm charcoal
      card: '40 25% 99%',
      cardForeground: '30 25% 18%',
      muted: '40 20% 94%',
      mutedForeground: '30 15% 50%',
      border: '40 18% 88%',
      input: '40 18% 94%',
      ring: '145 25% 38%',
      success: '145 50% 40%',
      warning: '38 85% 50%',
      error: '0 65% 50%',
      info: '200 65% 50%',
      highlight: '145 25% 93%',
      subtle: '40 20% 97%',
    },
    typography: {
      // Wild: Elegant serif display, refined body
      displayFont: '"Cormorant Garamond", Georgia, serif',
      headingFont: '"Work Sans", "Inter", system-ui, sans-serif',
      bodyFont: '"Work Sans", "Inter", system-ui, sans-serif',
      monoFont: '"JetBrains Mono", monospace',
      letterSpacing: {
        tight: '-0.01em',
        normal: '0.01em',
        wide: '0.12em',
        wider: '0.2em',
      },
    },
    layout: {
      containerMaxWidth: '1280px',
      sectionPadding: '96px',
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
    transparentHeader: true, // Transparent over hero imagery
    megaMenu: false,
    searchStyle: 'modal',
    quickView: false,
    wishlist: true,
    compare: false,
    productZoom: true,
    stickyAddToCart: false,
    productGridColumns: 3, // Editorial 3-column layout
    infiniteScroll: false,
    reviews: true,
    socialShare: true,
    whatsappSupport: false,
    aiRecommendations: true,
  },
  
  pages: createDefaultLayouts('food-wild-moon'),
};

// Fresh & Local - Modern farm-to-table concept
export const foodFreshLocal: ProductionTheme = {
  id: 'food-fresh-local',
  name: 'Fresh & Local',
  description: 'Modern farm-to-table marketplace with subscription boxes and local sourcing emphasis',
  category: 'food',
  version: '1.0.0',
  isDefault: false,
  isPremium: false,
  thumbnail: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1200',
    'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1200',
  ],
  inspirations: ['Blue Apron', 'Misfits Market', 'Daily Harvest', 'Hungryroot'],
  
  tokens: {
    colors: {
      // Fresh: Bright leafy green with clean whites
      primary: '142 72% 40%', // Bright green (#2DB84B)
      primaryForeground: '0 0% 100%',
      secondary: '0 0% 97%',
      secondaryForeground: '142 55% 18%',
      accent: '32 100% 52%', // Carrot orange
      accentForeground: '0 0% 100%',
      background: '0 0% 100%',
      foreground: '142 25% 12%',
      card: '0 0% 100%',
      cardForeground: '142 25% 12%',
      muted: '142 12% 96%',
      mutedForeground: '142 12% 45%',
      border: '142 10% 91%',
      input: '142 10% 95%',
      ring: '142 72% 40%',
      success: '142 72% 40%',
      warning: '38 95% 55%',
      error: '0 75% 55%',
      info: '200 75% 50%',
      highlight: '142 55% 94%',
      subtle: '142 12% 98%',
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
        sm: '12px',
        md: '16px',
        lg: '20px',
        xl: '28px',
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
  
  pages: createDefaultLayouts('food-fresh-local'),
};

export const foodThemes = [foodThriveMarket, foodWildMoon, foodFreshLocal];
