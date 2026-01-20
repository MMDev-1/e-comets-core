// Production Themes - Home & Garden Category
// Inspired by: Wayfair, CB2, Etsy, West Elm, Restoration Hardware

import { ProductionTheme } from '../types';
import { createDefaultLayouts } from '../utils';

// Home Cozy - Inspired by Wayfair, Pottery Barn
export const homeCozy: ProductionTheme = {
  id: 'home-cozy',
  name: 'Home Cozy',
  description: 'Warm, inviting design with comfortable aesthetics and family-friendly appeal',
  category: 'home',
  version: '1.0.0',
  isDefault: true,
  isPremium: false,
  thumbnail: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1200',
    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1200',
  ],
  inspirations: ['Wayfair', 'Pottery Barn', 'Crate & Barrel', 'Williams-Sonoma'],
  
  tokens: {
    colors: {
      primary: '28 45% 40%', // Warm terracotta
      primaryForeground: '0 0% 100%',
      secondary: '35 25% 95%',
      secondaryForeground: '28 35% 20%',
      accent: '165 40% 45%', // Sage
      accentForeground: '0 0% 100%',
      background: '40 20% 98%',
      foreground: '25 25% 15%',
      card: '0 0% 100%',
      cardForeground: '25 25% 15%',
      muted: '35 18% 94%',
      mutedForeground: '25 15% 45%',
      border: '35 12% 88%',
      input: '35 12% 94%',
      ring: '28 45% 40%',
      success: '160 45% 40%',
      warning: '38 85% 50%',
      error: '0 60% 50%',
      info: '200 60% 50%',
      highlight: '28 30% 93%',
      subtle: '35 18% 97%',
    },
    typography: {
      displayFont: '"Lora", Georgia, serif',
      headingFont: '"Nunito Sans", "Inter", system-ui, sans-serif',
      bodyFont: '"Nunito Sans", "Inter", system-ui, sans-serif',
      monoFont: '"JetBrains Mono", monospace',
      letterSpacing: {
        tight: '-0.01em',
        normal: '0',
        wide: '0.06em',
        wider: '0.12em',
      },
    },
    layout: {
      containerMaxWidth: '1440px',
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
  
  pages: createDefaultLayouts('home-cozy'),
};

// Home Modern - Inspired by CB2, West Elm
export const homeModern: ProductionTheme = {
  id: 'home-modern',
  name: 'Home Modern',
  description: 'Sleek, contemporary design with clean lines and minimalist appeal',
  category: 'home',
  version: '1.0.0',
  isDefault: false,
  isPremium: false,
  thumbnail: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200',
    'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200',
  ],
  inspirations: ['CB2', 'West Elm', 'Design Within Reach', 'Blu Dot'],
  
  tokens: {
    colors: {
      primary: '0 0% 12%',
      primaryForeground: '0 0% 100%',
      secondary: '0 0% 96%',
      secondaryForeground: '0 0% 12%',
      accent: '160 50% 45%', // Teal
      accentForeground: '0 0% 100%',
      background: '0 0% 100%',
      foreground: '0 0% 12%',
      card: '0 0% 100%',
      cardForeground: '0 0% 12%',
      muted: '0 0% 96%',
      mutedForeground: '0 0% 45%',
      border: '0 0% 91%',
      input: '0 0% 95%',
      ring: '160 50% 45%',
      success: '160 55% 40%',
      warning: '38 90% 50%',
      error: '0 70% 50%',
      info: '200 70% 50%',
      highlight: '160 35% 94%',
      subtle: '0 0% 98%',
    },
    typography: {
      displayFont: '"DM Serif Display", Georgia, serif',
      headingFont: '"DM Sans", "Inter", system-ui, sans-serif',
      bodyFont: '"DM Sans", "Inter", system-ui, sans-serif',
      monoFont: '"JetBrains Mono", monospace',
      letterSpacing: {
        tight: '-0.02em',
        normal: '0',
        wide: '0.08em',
        wider: '0.16em',
      },
    },
    layout: {
      containerMaxWidth: '1400px',
      sectionPadding: '88px',
      gridGap: '28px',
      borderRadius: {
        none: '0',
        sm: '2px',
        md: '4px',
        lg: '6px',
        xl: '8px',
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
    whatsappSupport: false,
    aiRecommendations: true,
  },
  
  pages: createDefaultLayouts('home-modern'),
};

// Home Artisan - Inspired by Etsy, Anthropologie Home
export const homeArtisan: ProductionTheme = {
  id: 'home-artisan',
  name: 'Home Artisan',
  description: 'Handcrafted, bohemian-inspired design with eclectic charm',
  category: 'home',
  version: '1.0.0',
  isDefault: false,
  isPremium: true,
  thumbnail: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1200',
    'https://images.unsplash.com/photo-1556909114-44e3e70034e2?w=1200',
  ],
  inspirations: ['Etsy', 'Anthropologie', 'Urban Outfitters Home', 'World Market'],
  
  tokens: {
    colors: {
      primary: '340 55% 45%', // Dusty rose
      primaryForeground: '0 0% 100%',
      secondary: '45 30% 95%',
      secondaryForeground: '340 40% 25%',
      accent: '45 80% 55%', // Mustard
      accentForeground: '45 50% 15%',
      background: '40 25% 98%',
      foreground: '35 25% 15%',
      card: '0 0% 100%',
      cardForeground: '35 25% 15%',
      muted: '40 18% 94%',
      mutedForeground: '35 15% 45%',
      border: '40 14% 88%',
      input: '40 14% 94%',
      ring: '340 55% 45%',
      success: '160 50% 40%',
      warning: '45 85% 55%',
      error: '0 65% 50%',
      info: '200 65% 50%',
      highlight: '340 35% 94%',
      subtle: '40 18% 97%',
    },
    typography: {
      displayFont: '"Abril Fatface", Georgia, serif',
      headingFont: '"Quicksand", "Inter", system-ui, sans-serif',
      bodyFont: '"Quicksand", "Inter", system-ui, sans-serif',
      monoFont: '"JetBrains Mono", monospace',
      letterSpacing: {
        tight: '-0.01em',
        normal: '0.02em',
        wide: '0.1em',
        wider: '0.18em',
      },
    },
    layout: {
      containerMaxWidth: '1360px',
      sectionPadding: '72px',
      gridGap: '20px',
      borderRadius: {
        none: '0',
        sm: '6px',
        md: '10px',
        lg: '14px',
        xl: '20px',
        full: '9999px',
      },
    },
  },
  
  features: {
    stickyHeader: true,
    transparentHeader: false,
    megaMenu: false,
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
  
  pages: createDefaultLayouts('home-artisan'),
};

export const homeThemes = [homeCozy, homeModern, homeArtisan];
