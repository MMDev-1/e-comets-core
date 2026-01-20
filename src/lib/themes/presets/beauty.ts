// Production Themes - Beauty Category
// Cloned from: Sephora, Glossier, Charlotte Tilbury, Ulta

import { ProductionTheme } from '../types';
import { createDefaultLayouts } from '../utils';

// Beauty Sephora - Cloned from sephora.com
// Key patterns: Clean white with black header, prominent search bar,
// category tabs, hero carousel with multiple banners, "Chosen For You"
export const beautySephora: ProductionTheme = {
  id: 'beauty-sephora',
  name: 'Sephora Beauty',
  description: 'Premium beauty retail with clean navigation and personalized recommendations',
  category: 'beauty',
  version: '2.0.0',
  isDefault: true,
  isPremium: false,
  thumbnail: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1200',
    'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=1200',
  ],
  inspirations: ['Sephora', 'Ulta', 'MAC', 'Space NK'],
  
  tokens: {
    colors: {
      // Sephora uses white with black and subtle peach/coral accents
      primary: '0 0% 0%',
      primaryForeground: '0 0% 100%',
      secondary: '15 30% 97%', // Very light peach
      secondaryForeground: '0 0% 10%',
      accent: '350 75% 55%', // Coral red
      accentForeground: '0 0% 100%',
      background: '0 0% 100%',
      foreground: '0 0% 10%',
      card: '0 0% 100%',
      cardForeground: '0 0% 10%',
      muted: '15 15% 96%',
      mutedForeground: '0 0% 45%',
      border: '15 10% 91%',
      input: '0 0% 100%',
      ring: '0 0% 0%',
      success: '142 65% 40%',
      warning: '38 90% 50%',
      error: '0 75% 55%',
      info: '199 85% 50%',
      highlight: '350 50% 96%',
      subtle: '15 10% 99%',
    },
    typography: {
      displayFont: '"Butler", Georgia, serif',
      headingFont: '"Proxima Nova", "Helvetica Neue", sans-serif',
      bodyFont: '"Proxima Nova", "Helvetica Neue", sans-serif',
      monoFont: '"SF Mono", monospace',
      letterSpacing: {
        tight: '-0.01em',
        normal: '0',
        wide: '0.05em',
        wider: '0.1em',
      },
    },
    layout: {
      containerMaxWidth: '1440px',
      sectionPadding: '48px',
      gridGap: '16px',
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
    compare: false,
    productZoom: true,
    stickyAddToCart: true,
    productGridColumns: 5,
    infiniteScroll: true,
    reviews: true,
    socialShare: true,
    whatsappSupport: false,
    aiRecommendations: true,
  },
  
  pages: createDefaultLayouts('beauty-sephora'),
};

// Beauty Glossier - Cloned from glossier.com
// Key patterns: Millennial pink, clean minimal, playful but refined,
// product-focused imagery, editorial content
export const beautyGlossier: ProductionTheme = {
  id: 'beauty-glossier',
  name: 'Glossier Clean',
  description: 'Minimal millennial-focused design with playful pink accents',
  category: 'beauty',
  version: '2.0.0',
  isDefault: false,
  isPremium: false,
  thumbnail: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=1200',
    'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=1200',
  ],
  inspirations: ['Glossier', 'The Ordinary', 'Drunk Elephant', 'Kosas'],
  
  tokens: {
    colors: {
      // Glossier uses their signature millennial pink
      primary: '350 80% 65%', // Glossier pink
      primaryForeground: '0 0% 100%',
      secondary: '350 50% 98%', // Very light pink
      secondaryForeground: '350 40% 20%',
      accent: '350 80% 65%',
      accentForeground: '0 0% 100%',
      background: '350 20% 99%',
      foreground: '350 15% 15%',
      card: '0 0% 100%',
      cardForeground: '350 15% 15%',
      muted: '350 25% 97%',
      mutedForeground: '350 10% 50%',
      border: '350 20% 93%',
      input: '0 0% 100%',
      ring: '350 80% 65%',
      success: '160 55% 45%',
      warning: '38 90% 50%',
      error: '0 75% 55%',
      info: '199 75% 50%',
      highlight: '350 50% 96%',
      subtle: '350 15% 99%',
    },
    typography: {
      displayFont: '"GT Super Display", Georgia, serif',
      headingFont: '"Roobert", "Inter", sans-serif',
      bodyFont: '"Roobert", "Inter", sans-serif',
      monoFont: '"JetBrains Mono", monospace',
      letterSpacing: {
        tight: '-0.01em',
        normal: '0',
        wide: '0.02em',
        wider: '0.04em',
      },
    },
    layout: {
      containerMaxWidth: '1200px',
      sectionPadding: '80px',
      gridGap: '24px',
      borderRadius: {
        none: '0',
        sm: '12px',
        md: '16px',
        lg: '20px',
        xl: '28px',
        full: '9999px',
      },
    },
  },
  
  features: {
    stickyHeader: true,
    transparentHeader: false,
    megaMenu: false,
    searchStyle: 'dropdown',
    quickView: false,
    wishlist: true,
    compare: false,
    productZoom: true,
    stickyAddToCart: true,
    productGridColumns: 3,
    infiniteScroll: true,
    reviews: true,
    socialShare: true,
    whatsappSupport: false,
    aiRecommendations: true,
  },
  
  pages: createDefaultLayouts('beauty-glossier'),
};

// Beauty Charlotte Tilbury - Cloned from charlottetilbury.com
// Key patterns: Luxurious gold/rose gold, glamorous typography,
// editorial photography, celebrity-focused
export const beautyCharlotte: ProductionTheme = {
  id: 'beauty-charlotte',
  name: 'Charlotte Tilbury Glam',
  description: 'Luxurious glamorous design with gold accents and editorial feel',
  category: 'beauty',
  version: '2.0.0',
  isDefault: false,
  isPremium: true,
  thumbnail: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=1200',
    'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1200',
  ],
  inspirations: ['Charlotte Tilbury', 'Tom Ford Beauty', 'Hourglass', 'Pat McGrath'],
  
  tokens: {
    colors: {
      // Charlotte Tilbury uses deep burgundy with rose gold
      primary: '350 45% 30%', // Deep burgundy
      primaryForeground: '0 0% 100%',
      secondary: '35 30% 96%', // Warm cream
      secondaryForeground: '350 35% 20%',
      accent: '38 75% 60%', // Rose gold
      accentForeground: '0 0% 10%',
      background: '35 20% 98%',
      foreground: '350 25% 12%',
      card: '0 0% 100%',
      cardForeground: '350 25% 12%',
      muted: '35 20% 95%',
      mutedForeground: '350 15% 45%',
      border: '35 15% 90%',
      input: '0 0% 100%',
      ring: '38 75% 60%',
      success: '160 50% 40%',
      warning: '38 85% 55%',
      error: '0 70% 55%',
      info: '210 65% 50%',
      highlight: '38 50% 94%',
      subtle: '35 15% 98%',
    },
    typography: {
      displayFont: '"Playfair Display", Georgia, serif',
      headingFont: '"Didot", "Bodoni MT", Georgia, serif',
      bodyFont: '"Montserrat", "Helvetica Neue", sans-serif',
      monoFont: '"JetBrains Mono", monospace',
      letterSpacing: {
        tight: '-0.01em',
        normal: '0',
        wide: '0.12em',
        wider: '0.2em',
      },
    },
    layout: {
      containerMaxWidth: '1400px',
      sectionPadding: '100px',
      gridGap: '24px',
      borderRadius: {
        none: '0',
        sm: '0',
        md: '0',
        lg: '2px',
        xl: '4px',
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
    compare: false,
    productZoom: true,
    stickyAddToCart: false,
    productGridColumns: 4,
    infiniteScroll: false,
    reviews: true,
    socialShare: true,
    whatsappSupport: false,
    aiRecommendations: true,
  },
  
  pages: createDefaultLayouts('beauty-charlotte'),
};

export const beautyThemes = [beautySephora, beautyGlossier, beautyCharlotte];
