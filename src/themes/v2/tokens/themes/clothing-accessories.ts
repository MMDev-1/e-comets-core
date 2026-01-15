// Clothing & Accessories Theme - High fashion, editorial, minimal
// Inspired by: Zara, COS, Everlane, Ssense

import { ThemeConfig, ThemeMeta, ColorTokens, ThemeFeatures } from '../../types';
import { createThemeTokens, baseTypography } from '../base';

const meta: ThemeMeta = {
  id: 'clothing-accessories',
  name: 'Clothing & Accessories',
  description: 'High-fashion editorial design for clothing, footwear, and accessories brands',
  icon: '👔',
  inspirations: ['Zara', 'COS', 'Everlane', 'Ssense'],
};

const colors: ColorTokens = {
  // Core palette - monochromatic with subtle warmth
  primary: '0 0% 10%', // Near black
  primaryForeground: '0 0% 100%',
  secondary: '30 5% 96%', // Off-white
  secondaryForeground: '0 0% 15%',
  accent: '30 30% 50%', // Warm tan/camel
  accentForeground: '0 0% 100%',
  
  // Backgrounds - clean whites
  background: '0 0% 100%',
  foreground: '0 0% 10%',
  card: '0 0% 100%',
  cardForeground: '0 0% 10%',
  muted: '0 0% 96%',
  mutedForeground: '0 0% 45%',
  
  // UI elements
  border: '0 0% 90%',
  input: '0 0% 96%',
  ring: '0 0% 10%',
  
  // Status colors
  success: '142 71% 35%',
  warning: '38 92% 50%',
  error: '0 84% 55%',
  info: '199 89% 48%',
  
  // Theme accents
  highlight: '30 30% 95%', // Light tan
  subtle: '0 0% 98%',
};

const typography = {
  ...baseTypography,
  displayFont: 'Didot, Playfair Display, Georgia, serif',
  headingFont: 'Helvetica Neue, system-ui, sans-serif',
  bodyFont: 'Helvetica Neue, system-ui, sans-serif',
  letterSpacing: {
    tight: '-0.025em',
    normal: '0.025em',
    wide: '0.1em',
    wider: '0.2em',
  },
};

const features: ThemeFeatures = {
  stickyHeader: true,
  transparentHeader: true,
  megaMenu: true,
  searchStyle: 'modal',
  quickView: true,
  wishlist: true,
  compare: false,
  productZoom: true,
  stickyAddToCart: true,
  productGridColumns: 3,
  infiniteScroll: true,
  lazyLoad: true,
  socialShare: true,
  reviews: true,
  whatsappSupport: true,
  liveChat: false,
  aiRecommendations: true,
};

export const clothingAccessoriesTheme: Partial<ThemeConfig> = {
  id: 'clothing-accessories',
  meta,
  tokens: createThemeTokens(colors, typography),
  features,
};
