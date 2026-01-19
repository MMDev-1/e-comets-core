// Clothing & Accessories Theme - Premium Athleisure & High Fashion
// Inspired by: Athletique, Zara, Alo Yoga, Lululemon, SSENSE

import { ThemeConfig, ThemeMeta, ColorTokens, ThemeFeatures } from '../../types';
import { createThemeTokens, baseTypography } from '../base';

const meta: ThemeMeta = {
  id: 'clothing-accessories',
  name: 'Clothing & Accessories',
  description: 'Premium athleisure and high-fashion design with bold typography and clean layouts',
  icon: '👔',
  inspirations: ['Athletique', 'Zara', 'Alo Yoga', 'Lululemon'],
};

const colors: ColorTokens = {
  // Core palette - High contrast black/white with warm accents
  primary: '0 0% 8%', // Rich black
  primaryForeground: '0 0% 100%',
  secondary: '30 10% 97%', // Warm off-white
  secondaryForeground: '0 0% 12%',
  accent: '25 35% 45%', // Warm camel/terracotta
  accentForeground: '0 0% 100%',
  
  // Backgrounds - Crisp whites
  background: '0 0% 100%',
  foreground: '0 0% 8%',
  card: '0 0% 100%',
  cardForeground: '0 0% 8%',
  muted: '30 10% 97%',
  mutedForeground: '0 0% 45%',
  
  // UI elements - Subtle and refined
  border: '30 5% 92%',
  input: '30 5% 96%',
  ring: '0 0% 8%',
  
  // Status colors - Muted luxury tones
  success: '160 50% 35%',
  warning: '35 90% 50%',
  error: '0 70% 50%',
  info: '210 70% 50%',
  
  // Theme accents
  highlight: '25 25% 94%', // Warm cream
  subtle: '30 10% 98%',
};

const typography = {
  ...baseTypography,
  // Display font for hero headlines - elegant serif
  displayFont: '"Playfair Display", Didot, Georgia, serif',
  // Heading font - clean sans with wide tracking
  headingFont: '"Inter", "Helvetica Neue", system-ui, sans-serif',
  // Body font - highly readable
  bodyFont: '"Inter", "Helvetica Neue", system-ui, sans-serif',
  letterSpacing: {
    tight: '-0.02em',
    normal: '0',
    wide: '0.1em', // For uppercase nav
    wider: '0.2em', // For badges/labels
  },
};

const features: ThemeFeatures = {
  stickyHeader: true,
  transparentHeader: false,
  megaMenu: true,
  searchStyle: 'modal' as const,
  quickView: false, // Clean, no popups
  wishlist: true,
  compare: false,
  productZoom: true,
  stickyAddToCart: true,
  productGridColumns: 4, // Generous spacing
  infiniteScroll: true,
  lazyLoad: true,
  socialShare: true,
  reviews: true,
  whatsappSupport: false,
  liveChat: false,
  aiRecommendations: true,
};

export const clothingAccessoriesTheme: Partial<ThemeConfig> = {
  id: 'clothing-accessories',
  meta,
  tokens: createThemeTokens(colors, typography),
  features,
};
