// Production Themes - Home & Garden Category
// Cloned from: Wayfair, Etsy, CB2

import { ProductionTheme } from '../types';
import { createDefaultLayouts } from '../utils';

// Wayfair Clone - Large-scale home ecommerce with deep categorization
export const homeWayfair: ProductionTheme = {
  id: 'home-wayfair',
  name: 'Wayfair',
  description: 'Large-scale home marketplace with room-based navigation, deep filtering, and deal-focused UI',
  category: 'home',
  version: '1.0.0',
  isDefault: true,
  isPremium: false,
  thumbnail: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1200',
    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1200',
  ],
  inspirations: ['Wayfair', 'Overstock', 'Joss & Main', 'AllModern'],
  
  tokens: {
    colors: {
      // Wayfair: Purple/plum primary with warm neutral backgrounds
      primary: '280 55% 42%', // Wayfair purple (#7B3F8C)
      primaryForeground: '0 0% 100%',
      secondary: '35 25% 96%', // Warm cream
      secondaryForeground: '280 40% 22%',
      accent: '45 95% 55%', // Sale yellow
      accentForeground: '45 60% 12%',
      background: '0 0% 100%',
      foreground: '280 20% 15%',
      card: '0 0% 100%',
      cardForeground: '280 20% 15%',
      muted: '280 10% 96%',
      mutedForeground: '280 10% 45%',
      border: '280 8% 90%',
      input: '280 8% 95%',
      ring: '280 55% 42%',
      success: '160 55% 40%',
      warning: '45 95% 55%',
      error: '0 70% 50%',
      info: '200 70% 50%',
      highlight: '45 80% 92%',
      subtle: '280 10% 98%',
    },
    typography: {
      // Wayfair: Clean, readable sans-serif throughout
      displayFont: '"Libre Baskerville", Georgia, serif',
      headingFont: '"Nunito Sans", "Inter", system-ui, sans-serif',
      bodyFont: '"Nunito Sans", "Inter", system-ui, sans-serif',
      monoFont: '"JetBrains Mono", monospace',
      letterSpacing: {
        tight: '-0.01em',
        normal: '0',
        wide: '0.05em',
        wider: '0.1em',
      },
    },
    layout: {
      containerMaxWidth: '1600px', // Wide for product grids
      sectionPadding: '56px',
      gridGap: '20px',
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
    megaMenu: true, // Room-based mega menu
    searchStyle: 'inline',
    quickView: true,
    wishlist: true,
    compare: true, // Compare products
    productZoom: true,
    stickyAddToCart: true,
    productGridColumns: 4,
    infiniteScroll: true,
    reviews: true,
    socialShare: true,
    whatsappSupport: false,
    aiRecommendations: true, // Room recommendations
  },
  
  pages: createDefaultLayouts('home-wayfair'),
};

// Etsy Clone - Creator marketplace with artisan focus
export const homeEtsy: ProductionTheme = {
  id: 'home-etsy',
  name: 'Etsy Artisan',
  description: 'Handcrafted marketplace with seller stories, unique finds, and gift-focused navigation',
  category: 'home',
  version: '1.0.0',
  isDefault: false,
  isPremium: false,
  thumbnail: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1200',
    'https://images.unsplash.com/photo-1556909114-44e3e70034e2?w=1200',
  ],
  inspirations: ['Etsy', 'Anthropologie Home', 'Urban Outfitters Home', 'World Market'],
  
  tokens: {
    colors: {
      // Etsy: Orange/coral primary with warm, crafty palette
      primary: '24 85% 52%', // Etsy orange (#F56400)
      primaryForeground: '0 0% 100%',
      secondary: '45 35% 95%', // Warm cream
      secondaryForeground: '24 60% 22%',
      accent: '160 45% 42%', // Teal accent
      accentForeground: '0 0% 100%',
      background: '48 30% 98%', // Warm off-white
      foreground: '24 25% 15%',
      card: '0 0% 100%',
      cardForeground: '24 25% 15%',
      muted: '45 22% 94%',
      mutedForeground: '24 15% 48%',
      border: '45 18% 88%',
      input: '45 18% 94%',
      ring: '24 85% 52%',
      success: '160 55% 40%',
      warning: '45 90% 55%',
      error: '0 70% 52%',
      info: '200 70% 50%',
      highlight: '24 60% 93%',
      subtle: '45 22% 97%',
    },
    typography: {
      // Etsy: Friendly, approachable typography
      displayFont: '"Abril Fatface", Georgia, serif',
      headingFont: '"Quicksand", "Inter", system-ui, sans-serif',
      bodyFont: '"Quicksand", "Inter", system-ui, sans-serif',
      monoFont: '"JetBrains Mono", monospace',
      letterSpacing: {
        tight: '-0.01em',
        normal: '0.01em',
        wide: '0.08em',
        wider: '0.15em',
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
        xl: '24px',
        full: '9999px',
      },
    },
  },
  
  features: {
    stickyHeader: true,
    transparentHeader: false,
    megaMenu: true, // Category + gift-focused mega menu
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
  
  pages: createDefaultLayouts('home-etsy'),
};

// CB2 Clone - Minimal design-led modern home
export const homeCB2: ProductionTheme = {
  id: 'home-cb2',
  name: 'CB2 Modern',
  description: 'Minimal design-led retail with editorial photography, room inspiration, and contemporary aesthetics',
  category: 'home',
  version: '1.0.0',
  isDefault: false,
  isPremium: true,
  thumbnail: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200',
    'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200',
  ],
  inspirations: ['CB2', 'West Elm', 'Design Within Reach', 'Restoration Hardware'],
  
  tokens: {
    colors: {
      // CB2: High-contrast black/white with occasional bold accent
      primary: '0 0% 8%', // Near black
      primaryForeground: '0 0% 100%',
      secondary: '0 0% 96%',
      secondaryForeground: '0 0% 12%',
      accent: '165 60% 42%', // Teal accent
      accentForeground: '0 0% 100%',
      background: '0 0% 100%',
      foreground: '0 0% 8%',
      card: '0 0% 100%',
      cardForeground: '0 0% 8%',
      muted: '0 0% 96%',
      mutedForeground: '0 0% 45%',
      border: '0 0% 90%',
      input: '0 0% 95%',
      ring: '0 0% 8%',
      success: '165 55% 40%',
      warning: '38 90% 50%',
      error: '0 70% 50%',
      info: '200 70% 50%',
      highlight: '0 0% 95%',
      subtle: '0 0% 98%',
    },
    typography: {
      // CB2: Refined modern typography with wide letter spacing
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
      containerMaxWidth: '1440px',
      sectionPadding: '96px', // Generous white space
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
    transparentHeader: true, // Transparent over hero
    megaMenu: true,
    searchStyle: 'modal',
    quickView: false,
    wishlist: true,
    compare: true,
    productZoom: true,
    stickyAddToCart: false,
    productGridColumns: 3, // Editorial 3-column
    infiniteScroll: false,
    reviews: true,
    socialShare: true,
    whatsappSupport: false,
    aiRecommendations: true,
  },
  
  pages: createDefaultLayouts('home-cb2'),
};

export const homeThemes = [homeWayfair, homeEtsy, homeCB2];
