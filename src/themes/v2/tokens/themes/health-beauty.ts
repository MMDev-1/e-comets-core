// Health & Beauty Theme - Elegant, clean, spa-like aesthetic
// Inspired by: Sephora, Glossier, Aesop, The Ordinary

import { ThemeConfig, ThemeMeta, ColorTokens, ThemeFeatures } from '../../types';
import { createThemeTokens, baseTypography } from '../base';

const meta: ThemeMeta = {
  id: 'health-beauty',
  name: 'Health & Beauty',
  description: 'Elegant and clean design perfect for skincare, cosmetics, wellness, and beauty brands',
  icon: '✨',
  inspirations: ['Sephora', 'Glossier', 'Aesop', 'The Ordinary'],
};

const colors: ColorTokens = {
  // Core palette - soft rose and blush tones
  primary: '346 77% 50%', // Rose pink
  primaryForeground: '0 0% 100%',
  secondary: '30 25% 90%', // Warm beige
  secondaryForeground: '30 10% 25%',
  accent: '346 60% 60%', // Lighter rose
  accentForeground: '0 0% 100%',
  
  // Backgrounds - clean whites with warm undertones
  background: '30 20% 99%',
  foreground: '30 10% 10%',
  card: '0 0% 100%',
  cardForeground: '30 10% 15%',
  muted: '30 15% 95%',
  mutedForeground: '30 10% 45%',
  
  // UI elements
  border: '30 15% 90%',
  input: '30 15% 92%',
  ring: '346 77% 50%',
  
  // Status colors
  success: '158 64% 40%',
  warning: '38 92% 50%',
  error: '0 84% 60%',
  info: '199 89% 48%',
  
  // Theme accents
  highlight: '346 77% 95%', // Very light rose
  subtle: '30 20% 97%',
};

const typography = {
  ...baseTypography,
  displayFont: 'Cormorant Garamond, Georgia, serif',
  headingFont: 'Montserrat, system-ui, sans-serif',
  bodyFont: 'Lato, system-ui, sans-serif',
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
  productGridColumns: 4,
  infiniteScroll: true,
  lazyLoad: true,
  socialShare: true,
  reviews: true,
  whatsappSupport: true,
  liveChat: false,
  aiRecommendations: true,
};

export const healthBeautyTheme: Partial<ThemeConfig> = {
  id: 'health-beauty',
  meta,
  tokens: createThemeTokens(colors, typography),
  features,
};
