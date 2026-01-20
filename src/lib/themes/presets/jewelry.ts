// Production Themes - Jewelry Category
// Cloned from: Swarovski, Tiffany & Co., MVMT, Cartier

import { ProductionTheme } from '../types';
import { createDefaultLayouts } from '../utils';

// Jewelry Swarovski - Cloned from swarovski.com
export const jewelrySwarovski: ProductionTheme = {
  id: 'jewelry-swarovski',
  name: 'Swarovski Crystal',
  description: 'Elegant fullscreen hero with crystal-inspired luxury aesthetics',
  category: 'jewelry',
  version: '2.0.0',
  isDefault: true,
  isPremium: false,
  thumbnail: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600',
  previewImages: ['https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1200'],
  inspirations: ['Swarovski', 'Pandora', 'Bulgari'],
  tokens: {
    colors: {
      primary: '0 0% 0%',
      primaryForeground: '0 0% 100%',
      secondary: '0 0% 97%',
      secondaryForeground: '0 0% 0%',
      accent: '200 70% 60%', // Crystal blue
      accentForeground: '0 0% 100%',
      background: '0 0% 100%',
      foreground: '0 0% 10%',
      card: '0 0% 100%',
      cardForeground: '0 0% 10%',
      muted: '0 0% 96%',
      mutedForeground: '0 0% 45%',
      border: '0 0% 92%',
      input: '0 0% 97%',
      ring: '0 0% 0%',
      success: '160 50% 40%',
      warning: '38 90% 50%',
      error: '0 70% 50%',
      info: '200 70% 55%',
      highlight: '200 40% 95%',
      subtle: '0 0% 99%',
    },
    typography: {
      displayFont: '"Cormorant Garamond", Georgia, serif',
      headingFont: '"Inter", sans-serif',
      bodyFont: '"Inter", sans-serif',
      monoFont: '"JetBrains Mono", monospace',
      letterSpacing: { tight: '-0.01em', normal: '0', wide: '0.15em', wider: '0.25em' },
    },
    layout: {
      containerMaxWidth: '1440px',
      sectionPadding: '80px',
      gridGap: '24px',
      borderRadius: { none: '0', sm: '0', md: '0', lg: '0', xl: '0', full: '9999px' },
    },
  },
  features: {
    stickyHeader: true, transparentHeader: true, megaMenu: true, searchStyle: 'modal',
    quickView: false, wishlist: true, compare: false, productZoom: true,
    stickyAddToCart: false, productGridColumns: 3, infiniteScroll: false,
    reviews: true, socialShare: true, whatsappSupport: true, aiRecommendations: true,
  },
  pages: createDefaultLayouts('jewelry-swarovski'),
};

// Jewelry Tiffany
export const jewelryTiffany: ProductionTheme = {
  id: 'jewelry-tiffany',
  name: 'Tiffany Luxury',
  description: 'Iconic Tiffany blue with timeless elegance',
  category: 'jewelry',
  version: '2.0.0',
  isDefault: false,
  isPremium: true,
  thumbnail: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600',
  previewImages: ['https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=1200'],
  inspirations: ['Tiffany & Co.', 'Cartier', 'Van Cleef'],
  tokens: {
    colors: {
      primary: '174 55% 42%', // Tiffany blue
      primaryForeground: '0 0% 100%',
      secondary: '174 20% 97%',
      secondaryForeground: '0 0% 10%',
      accent: '174 55% 42%',
      accentForeground: '0 0% 100%',
      background: '0 0% 100%',
      foreground: '0 0% 10%',
      card: '0 0% 100%',
      cardForeground: '0 0% 10%',
      muted: '174 10% 96%',
      mutedForeground: '0 0% 45%',
      border: '174 8% 92%',
      input: '174 8% 97%',
      ring: '174 55% 42%',
      success: '160 50% 40%', warning: '38 90% 50%', error: '0 70% 50%', info: '210 70% 50%',
      highlight: '174 30% 94%', subtle: '174 8% 99%',
    },
    typography: {
      displayFont: '"Cormorant Garamond", Georgia, serif',
      headingFont: '"Inter", sans-serif',
      bodyFont: '"Inter", sans-serif',
      monoFont: '"JetBrains Mono", monospace',
      letterSpacing: { tight: '-0.01em', normal: '0', wide: '0.15em', wider: '0.25em' },
    },
    layout: {
      containerMaxWidth: '1400px', sectionPadding: '100px', gridGap: '32px',
      borderRadius: { none: '0', sm: '0', md: '2px', lg: '4px', xl: '6px', full: '9999px' },
    },
  },
  features: {
    stickyHeader: true, transparentHeader: true, megaMenu: true, searchStyle: 'modal',
    quickView: false, wishlist: true, compare: false, productZoom: true,
    stickyAddToCart: false, productGridColumns: 3, infiniteScroll: false,
    reviews: true, socialShare: true, whatsappSupport: true, aiRecommendations: true,
  },
  pages: createDefaultLayouts('jewelry-tiffany'),
};

export const jewelryThemes = [jewelrySwarovski, jewelryTiffany];
