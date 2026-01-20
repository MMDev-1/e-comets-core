// Production Themes - Fashion Category
// Cloned from: ASOS, Zara, Nike, Mytheresa, SSENSE, COS

import { ProductionTheme } from '../types';
import { createDefaultLayouts } from '../utils';

// Fashion Zara - Cloned from zara.com
// Key patterns: Minimal black/white, fullscreen editorial imagery, 
// split-screen layouts, uppercase typography, very clean navigation
export const fashionZara: ProductionTheme = {
  id: 'fashion-zara',
  name: 'Zara Minimal',
  description: 'Ultra-minimal editorial design with full-bleed imagery and refined typography',
  category: 'fashion',
  version: '2.0.0',
  isDefault: true,
  isPremium: false,
  thumbnail: 'https://images.unsplash.com/photo-1558171813-4c088753af8f?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1558171813-4c088753af8f?w=1200',
    'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1200',
  ],
  inspirations: ['Zara', 'COS', 'Massimo Dutti', 'ARKET'],
  
  tokens: {
    colors: {
      // Zara uses pure black/white with minimal color
      primary: '0 0% 0%',
      primaryForeground: '0 0% 100%',
      secondary: '0 0% 98%',
      secondaryForeground: '0 0% 0%',
      accent: '0 0% 0%',
      accentForeground: '0 0% 100%',
      background: '0 0% 100%',
      foreground: '0 0% 0%',
      card: '0 0% 100%',
      cardForeground: '0 0% 0%',
      muted: '0 0% 96%',
      mutedForeground: '0 0% 40%',
      border: '0 0% 90%',
      input: '0 0% 96%',
      ring: '0 0% 0%',
      success: '142 70% 35%',
      warning: '38 90% 50%',
      error: '0 70% 50%',
      info: '210 70% 50%',
      highlight: '0 0% 95%',
      subtle: '0 0% 98%',
    },
    typography: {
      // Zara uses clean sans-serif with very wide letter-spacing for headers
      displayFont: '"Helvetica Neue", Arial, sans-serif',
      headingFont: '"Helvetica Neue", Arial, sans-serif',
      bodyFont: '"Helvetica Neue", Arial, sans-serif',
      monoFont: '"SF Mono", monospace',
      letterSpacing: {
        tight: '-0.02em',
        normal: '0',
        wide: '0.15em', // Zara uses very wide letter-spacing
        wider: '0.25em',
      },
    },
    layout: {
      containerMaxWidth: '100%', // Zara uses full-width layouts
      sectionPadding: '0px', // Minimal padding for edge-to-edge look
      gridGap: '1px', // Minimal gaps
      borderRadius: {
        none: '0',
        sm: '0',
        md: '0',
        lg: '0',
        xl: '0',
        full: '0',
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
    productGridColumns: 4,
    infiniteScroll: false,
    reviews: false, // Zara doesn't show reviews prominently
    socialShare: false,
    whatsappSupport: false,
    aiRecommendations: true,
  },
  
  pages: createDefaultLayouts('fashion-zara'),
};

// Fashion Nike - Cloned from nike.com
// Key patterns: Bold black with vibrant accents, dynamic hero sections,
// strong CTAs, athletic typography, story-driven product presentation
export const fashionNike: ProductionTheme = {
  id: 'fashion-nike',
  name: 'Nike Bold',
  description: 'Dynamic athletic design with bold typography and story-driven layouts',
  category: 'fashion',
  version: '2.0.0',
  isDefault: false,
  isPremium: false,
  thumbnail: 'https://images.unsplash.com/photo-1556906781-9a412961c28c?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1556906781-9a412961c28c?w=1200',
    'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=1200',
  ],
  inspirations: ['Nike', 'Adidas', 'Under Armour', 'Foot Locker'],
  
  tokens: {
    colors: {
      // Nike uses pure black with orange-red accent
      primary: '0 0% 0%',
      primaryForeground: '0 0% 100%',
      secondary: '0 0% 97%',
      secondaryForeground: '0 0% 0%',
      accent: '14 100% 50%', // Nike orange
      accentForeground: '0 0% 100%',
      background: '0 0% 100%',
      foreground: '0 0% 7%',
      card: '0 0% 100%',
      cardForeground: '0 0% 7%',
      muted: '0 0% 96%',
      mutedForeground: '0 0% 45%',
      border: '0 0% 91%',
      input: '0 0% 96%',
      ring: '14 100% 50%',
      success: '142 71% 45%',
      warning: '38 92% 50%',
      error: '0 84% 60%',
      info: '199 89% 48%',
      highlight: '14 100% 97%',
      subtle: '0 0% 98%',
    },
    typography: {
      // Nike uses Futura-style condensed fonts
      displayFont: '"Oswald", "Bebas Neue", "Impact", sans-serif',
      headingFont: '"Nike Futura", "Helvetica Neue", sans-serif',
      bodyFont: '"Helvetica Neue", Arial, sans-serif',
      monoFont: '"SF Mono", monospace',
      letterSpacing: {
        tight: '-0.02em',
        normal: '0',
        wide: '0.02em',
        wider: '0.05em',
      },
    },
    layout: {
      containerMaxWidth: '1920px',
      sectionPadding: '48px',
      gridGap: '12px',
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
    productGridColumns: 3,
    infiniteScroll: true,
    reviews: true,
    socialShare: true,
    whatsappSupport: false,
    aiRecommendations: true,
  },
  
  pages: createDefaultLayouts('fashion-nike'),
};

// Fashion ASOS - Cloned from asos.com
// Key patterns: Dense product grids, prominent search, trend-driven,
// bold colored promotions, mobile-first navigation
export const fashionAsos: ProductionTheme = {
  id: 'fashion-asos',
  name: 'ASOS Trend',
  description: 'Trend-driven design with dense product grids and bold promotions',
  category: 'fashion',
  version: '2.0.0',
  isDefault: false,
  isPremium: true,
  thumbnail: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1445205170230-053b83016050?w=1200',
    'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=1200',
  ],
  inspirations: ['ASOS', 'Boohoo', 'SHEIN', 'Revolve'],
  
  tokens: {
    colors: {
      // ASOS uses white with black text and colorful promo banners
      primary: '0 0% 10%',
      primaryForeground: '0 0% 100%',
      secondary: '0 0% 97%',
      secondaryForeground: '0 0% 10%',
      accent: '330 80% 55%', // Magenta/pink for sales
      accentForeground: '0 0% 100%',
      background: '0 0% 100%',
      foreground: '0 0% 10%',
      card: '0 0% 100%',
      cardForeground: '0 0% 10%',
      muted: '0 0% 96%',
      mutedForeground: '0 0% 50%',
      border: '0 0% 90%',
      input: '0 0% 100%',
      ring: '0 0% 10%',
      success: '142 70% 40%',
      warning: '38 90% 50%',
      error: '0 80% 55%',
      info: '199 85% 50%',
      highlight: '330 50% 95%',
      subtle: '0 0% 99%',
    },
    typography: {
      displayFont: '"Futura PT", "Futura", "Trebuchet MS", sans-serif',
      headingFont: '"Futura PT", "Futura", sans-serif',
      bodyFont: '"Futura PT", "Futura", Arial, sans-serif',
      monoFont: '"SF Mono", monospace',
      letterSpacing: {
        tight: '-0.01em',
        normal: '0',
        wide: '0.03em',
        wider: '0.06em',
      },
    },
    layout: {
      containerMaxWidth: '1440px',
      sectionPadding: '40px',
      gridGap: '16px',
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
  
  pages: createDefaultLayouts('fashion-asos'),
};

export const fashionThemes = [fashionZara, fashionNike, fashionAsos];
