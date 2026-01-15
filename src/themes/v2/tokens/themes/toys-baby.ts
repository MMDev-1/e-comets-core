// Toys & Games / Baby Products Theme - Playful yet premium
// Inspired by: LEGO, Pottery Barn Kids, BuyBuy Baby, Hamleys

import { ThemeConfig, ThemeMeta, ColorTokens, ThemeFeatures } from '../../types';
import { createThemeTokens, baseTypography } from '../base';

const meta: ThemeMeta = {
  id: 'toys-baby',
  name: 'Toys & Baby',
  description: 'Playful yet premium design for toys, games, and baby products',
  icon: '🧸',
  inspirations: ['LEGO', 'Pottery Barn Kids', 'BuyBuy Baby', 'Hamleys'],
};

const colors: ColorTokens = {
  // Core palette - cheerful but sophisticated
  primary: '199 89% 48%', // Sky blue
  primaryForeground: '0 0% 100%',
  secondary: '340 82% 95%', // Soft pink
  secondaryForeground: '340 40% 25%',
  accent: '38 92% 50%', // Sunny yellow
  accentForeground: '0 0% 10%',
  
  // Backgrounds - soft, gentle whites
  background: '210 40% 99%',
  foreground: '210 20% 20%',
  card: '0 0% 100%',
  cardForeground: '210 20% 20%',
  muted: '210 30% 96%',
  mutedForeground: '210 15% 45%',
  
  // UI elements
  border: '210 25% 90%',
  input: '210 30% 96%',
  ring: '199 89% 48%',
  
  // Status colors
  success: '142 71% 45%',
  warning: '38 92% 50%',
  error: '0 84% 60%',
  info: '199 89% 48%',
  
  // Theme accents
  highlight: '199 70% 95%', // Light blue
  subtle: '210 30% 98%',
};

const typography = {
  ...baseTypography,
  displayFont: 'Fredoka One, Poppins, sans-serif',
  headingFont: 'Nunito, system-ui, sans-serif',
  bodyFont: 'Nunito, system-ui, sans-serif',
};

const features: ThemeFeatures = {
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
  lazyLoad: true,
  socialShare: true,
  reviews: true,
  whatsappSupport: true,
  liveChat: false,
  aiRecommendations: true,
};

export const toysBabyTheme: Partial<ThemeConfig> = {
  id: 'toys-baby',
  meta,
  tokens: createThemeTokens(colors, typography),
  features,
};
