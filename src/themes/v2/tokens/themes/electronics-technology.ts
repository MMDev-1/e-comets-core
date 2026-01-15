// Electronics & Technology Theme - Clean, modern, product-focused
// Inspired by: Apple Store, Samsung, Best Buy, Sony

import { ThemeConfig, ThemeMeta, ColorTokens, ThemeFeatures } from '../../types';
import { createThemeTokens, baseTypography } from '../base';

const meta: ThemeMeta = {
  id: 'electronics-technology',
  name: 'Electronics & Technology',
  description: 'Clean and modern design for tech products, gadgets, and electronics',
  icon: '📱',
  inspirations: ['Apple Store', 'Samsung', 'Best Buy', 'Sony'],
};

const colors: ColorTokens = {
  // Core palette - cool blues and grays
  primary: '221 83% 53%', // Electric blue
  primaryForeground: '0 0% 100%',
  secondary: '220 13% 95%', // Cool gray
  secondaryForeground: '220 13% 20%',
  accent: '262 83% 58%', // Tech purple
  accentForeground: '0 0% 100%',
  
  // Backgrounds - clean whites and light grays
  background: '0 0% 100%',
  foreground: '220 13% 10%',
  card: '0 0% 100%',
  cardForeground: '220 13% 10%',
  muted: '220 13% 96%',
  mutedForeground: '220 13% 45%',
  
  // UI elements
  border: '220 13% 91%',
  input: '220 13% 95%',
  ring: '221 83% 53%',
  
  // Status colors
  success: '142 71% 45%',
  warning: '38 92% 50%',
  error: '0 84% 60%',
  info: '199 89% 48%',
  
  // Theme accents
  highlight: '221 83% 97%', // Very light blue
  subtle: '220 13% 98%',
};

const typography = {
  ...baseTypography,
  displayFont: 'SF Pro Display, system-ui, sans-serif',
  headingFont: 'SF Pro Display, system-ui, sans-serif',
  bodyFont: 'SF Pro Text, system-ui, sans-serif',
};

const features: ThemeFeatures = {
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
  lazyLoad: true,
  socialShare: true,
  reviews: true,
  whatsappSupport: true,
  liveChat: true,
  aiRecommendations: true,
};

export const electronicsTechnologyTheme: Partial<ThemeConfig> = {
  id: 'electronics-technology',
  meta,
  tokens: createThemeTokens(colors, typography),
  features,
};
