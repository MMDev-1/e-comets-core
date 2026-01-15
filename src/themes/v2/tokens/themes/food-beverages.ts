// Food & Beverages / Groceries Theme - Fresh, organic, appetizing
// Inspired by: Whole Foods, Thrive Market, Fresh Direct, Instacart

import { ThemeConfig, ThemeMeta, ColorTokens, ThemeFeatures } from '../../types';
import { createThemeTokens, baseTypography } from '../base';

const meta: ThemeMeta = {
  id: 'food-beverages',
  name: 'Food & Beverages',
  description: 'Fresh and appetizing design for grocery stores, food brands, and restaurants',
  icon: '🥗',
  inspirations: ['Whole Foods', 'Thrive Market', 'Fresh Direct', 'Instacart'],
};

const colors: ColorTokens = {
  // Core palette - fresh greens and warm earth tones
  primary: '142 71% 35%', // Fresh green
  primaryForeground: '0 0% 100%',
  secondary: '38 50% 95%', // Warm cream
  secondaryForeground: '38 30% 20%',
  accent: '25 95% 53%', // Orange/appetizing
  accentForeground: '0 0% 100%',
  
  // Backgrounds - warm whites
  background: '40 33% 99%',
  foreground: '30 15% 15%',
  card: '0 0% 100%',
  cardForeground: '30 15% 15%',
  muted: '40 30% 96%',
  mutedForeground: '30 15% 45%',
  
  // UI elements
  border: '40 25% 90%',
  input: '40 30% 95%',
  ring: '142 71% 35%',
  
  // Status colors
  success: '142 71% 35%',
  warning: '38 92% 50%',
  error: '0 84% 55%',
  info: '199 89% 48%',
  
  // Theme accents
  highlight: '142 50% 95%', // Light green
  subtle: '40 30% 98%',
};

const typography = {
  ...baseTypography,
  displayFont: 'Merriweather, Georgia, serif',
  headingFont: 'Poppins, system-ui, sans-serif',
  bodyFont: 'Open Sans, system-ui, sans-serif',
};

const features: ThemeFeatures = {
  stickyHeader: true,
  transparentHeader: false,
  megaMenu: true,
  searchStyle: 'inline',
  quickView: true,
  wishlist: true,
  compare: false,
  productZoom: false,
  stickyAddToCart: true,
  productGridColumns: 5,
  infiniteScroll: true,
  lazyLoad: true,
  socialShare: false,
  reviews: true,
  whatsappSupport: true,
  liveChat: false,
  aiRecommendations: true,
};

export const foodBeveragesTheme: Partial<ThemeConfig> = {
  id: 'food-beverages',
  meta,
  tokens: createThemeTokens(colors, typography),
  features,
};
