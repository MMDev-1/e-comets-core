// Jewelry & Watches Theme - Luxurious, sophisticated, elegant
// Inspired by: Cartier, Tiffany & Co., Rolex, Bulgari

import { ThemeConfig, ThemeMeta, ColorTokens, ThemeFeatures } from '../../types';
import { createThemeTokens, baseTypography } from '../base';

const meta: ThemeMeta = {
  id: 'jewelry-watches',
  name: 'Jewelry & Watches',
  description: 'Luxurious and sophisticated design for fine jewelry, watches, and luxury accessories',
  icon: '💎',
  inspirations: ['Cartier', 'Tiffany & Co.', 'Rolex', 'Bulgari'],
};

const colors: ColorTokens = {
  // Core palette - rich golds and deep blacks
  primary: '43 96% 56%', // Rich gold
  primaryForeground: '0 0% 10%',
  secondary: '0 0% 5%', // Near black
  secondaryForeground: '0 0% 95%',
  accent: '43 80% 45%', // Deeper gold
  accentForeground: '0 0% 10%',
  
  // Backgrounds - elegant cream and black options
  background: '40 20% 98%',
  foreground: '0 0% 10%',
  card: '0 0% 100%',
  cardForeground: '0 0% 10%',
  muted: '40 15% 95%',
  mutedForeground: '0 0% 40%',
  
  // UI elements
  border: '40 15% 88%',
  input: '40 15% 95%',
  ring: '43 96% 56%',
  
  // Status colors
  success: '142 50% 40%',
  warning: '38 92% 50%',
  error: '0 70% 50%',
  info: '199 70% 45%',
  
  // Theme accents
  highlight: '43 60% 95%', // Light gold
  subtle: '40 15% 97%',
};

const typography = {
  ...baseTypography,
  displayFont: 'Cinzel, Georgia, serif',
  headingFont: 'Cormorant Garamond, Georgia, serif',
  bodyFont: 'Raleway, system-ui, sans-serif',
  letterSpacing: {
    tight: '0',
    normal: '0.05em',
    wide: '0.15em',
    wider: '0.25em',
  },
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
  infiniteScroll: false,
  lazyLoad: true,
  socialShare: true,
  reviews: true,
  whatsappSupport: true,
  liveChat: true,
  aiRecommendations: true,
};

export const jewelryWatchesTheme: Partial<ThemeConfig> = {
  id: 'jewelry-watches',
  meta,
  tokens: createThemeTokens(colors, typography),
  features,
};
