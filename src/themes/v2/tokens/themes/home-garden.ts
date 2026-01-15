// Home & Garden / Furniture & Decor Theme - Sophisticated, lifestyle-focused
// Inspired by: West Elm, Crate & Barrel, CB2, Restoration Hardware

import { ThemeConfig, ThemeMeta, ColorTokens, ThemeFeatures } from '../../types';
import { createThemeTokens, baseTypography } from '../base';

const meta: ThemeMeta = {
  id: 'home-garden',
  name: 'Home & Garden',
  description: 'Sophisticated lifestyle design for furniture, home decor, and garden products',
  icon: '🏠',
  inspirations: ['West Elm', 'Crate & Barrel', 'CB2', 'Restoration Hardware'],
};

const colors: ColorTokens = {
  // Core palette - earthy neutrals with warmth
  primary: '24 10% 25%', // Warm charcoal
  primaryForeground: '0 0% 100%',
  secondary: '30 30% 95%', // Warm linen
  secondaryForeground: '24 10% 20%',
  accent: '24 50% 45%', // Terracotta
  accentForeground: '0 0% 100%',
  
  // Backgrounds - warm whites and soft creams
  background: '30 20% 98%',
  foreground: '24 10% 15%',
  card: '0 0% 100%',
  cardForeground: '24 10% 15%',
  muted: '30 20% 95%',
  mutedForeground: '24 10% 45%',
  
  // UI elements
  border: '30 15% 88%',
  input: '30 20% 95%',
  ring: '24 10% 25%',
  
  // Status colors
  success: '142 55% 40%',
  warning: '38 92% 50%',
  error: '0 70% 55%',
  info: '199 75% 48%',
  
  // Theme accents
  highlight: '24 30% 95%', // Light terracotta
  subtle: '30 20% 97%',
};

const typography = {
  ...baseTypography,
  displayFont: 'Libre Baskerville, Georgia, serif',
  headingFont: 'Josefin Sans, system-ui, sans-serif',
  bodyFont: 'Source Sans Pro, system-ui, sans-serif',
};

const features: ThemeFeatures = {
  stickyHeader: true,
  transparentHeader: true,
  megaMenu: true,
  searchStyle: 'modal',
  quickView: true,
  wishlist: true,
  compare: true,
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

export const homeGardenTheme: Partial<ThemeConfig> = {
  id: 'home-garden',
  meta,
  tokens: createThemeTokens(colors, typography),
  features,
};
