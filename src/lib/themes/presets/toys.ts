// Production Themes - Toys & Kids Category
// Inspired by: Mumzworld, Primary, Rockets of Awesome, Maisonette

import { ProductionTheme } from '../types';
import { createDefaultLayouts } from '../utils';

// Toys Playful - Inspired by Primary, Rockets of Awesome
export const toysPlayful: ProductionTheme = {
  id: 'toys-playful',
  name: 'Toys Playful',
  description: 'Vibrant, energetic design with playful colors and child-friendly appeal',
  category: 'toys',
  version: '1.0.0',
  isDefault: true,
  isPremium: false,
  thumbnail: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=1200',
    'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=1200',
  ],
  inspirations: ['Primary', 'Rockets of Awesome', 'Cat & Jack', 'Hanna Andersson'],
  
  tokens: {
    colors: {
      primary: '200 85% 50%', // Bright blue
      primaryForeground: '0 0% 100%',
      secondary: '55 85% 95%',
      secondaryForeground: '200 60% 25%',
      accent: '340 80% 55%', // Hot pink
      accentForeground: '0 0% 100%',
      background: '0 0% 100%',
      foreground: '240 20% 20%',
      card: '0 0% 100%',
      cardForeground: '240 20% 20%',
      muted: '200 30% 96%',
      mutedForeground: '240 10% 45%',
      border: '200 20% 90%',
      input: '200 20% 95%',
      ring: '200 85% 50%',
      success: '160 70% 45%',
      warning: '45 95% 55%',
      error: '0 80% 55%',
      info: '200 85% 55%',
      highlight: '55 70% 92%',
      subtle: '200 20% 98%',
    },
    typography: {
      displayFont: '"Baloo 2", "Comic Sans MS", cursive',
      headingFont: '"Nunito", "Inter", system-ui, sans-serif',
      bodyFont: '"Nunito", "Inter", system-ui, sans-serif',
      monoFont: '"JetBrains Mono", monospace',
      letterSpacing: {
        tight: '-0.01em',
        normal: '0',
        wide: '0.04em',
        wider: '0.08em',
      },
    },
    layout: {
      containerMaxWidth: '1400px',
      sectionPadding: '64px',
      gridGap: '20px',
      borderRadius: {
        none: '0',
        sm: '10px',
        md: '14px',
        lg: '18px',
        xl: '24px',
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
    productGridColumns: 4,
    infiniteScroll: true,
    reviews: true,
    socialShare: true,
    whatsappSupport: true,
    aiRecommendations: true,
  },
  
  pages: createDefaultLayouts('toys-playful'),
};

// Toys Premium - Inspired by Maisonette, Pottery Barn Kids
export const toysPremium: ProductionTheme = {
  id: 'toys-premium',
  name: 'Toys Premium',
  description: 'Sophisticated, parent-friendly design with curated aesthetics',
  category: 'toys',
  version: '1.0.0',
  isDefault: false,
  isPremium: false,
  thumbnail: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=1200',
    'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=1200',
  ],
  inspirations: ['Maisonette', 'Pottery Barn Kids', 'Mini Boden', 'Tea Collection'],
  
  tokens: {
    colors: {
      primary: '10 45% 55%', // Warm coral
      primaryForeground: '0 0% 100%',
      secondary: '45 30% 96%',
      secondaryForeground: '10 35% 25%',
      accent: '185 55% 45%', // Teal
      accentForeground: '0 0% 100%',
      background: '40 20% 99%',
      foreground: '25 20% 18%',
      card: '0 0% 100%',
      cardForeground: '25 20% 18%',
      muted: '40 15% 95%',
      mutedForeground: '25 12% 45%',
      border: '40 12% 90%',
      input: '40 12% 95%',
      ring: '10 45% 55%',
      success: '160 50% 42%',
      warning: '40 90% 55%',
      error: '0 65% 55%',
      info: '200 65% 50%',
      highlight: '10 35% 94%',
      subtle: '40 15% 98%',
    },
    typography: {
      displayFont: '"Playfair Display", Georgia, serif',
      headingFont: '"Poppins", "Inter", system-ui, sans-serif',
      bodyFont: '"Poppins", "Inter", system-ui, sans-serif',
      monoFont: '"JetBrains Mono", monospace',
      letterSpacing: {
        tight: '-0.01em',
        normal: '0',
        wide: '0.06em',
        wider: '0.12em',
      },
    },
    layout: {
      containerMaxWidth: '1380px',
      sectionPadding: '80px',
      gridGap: '24px',
      borderRadius: {
        none: '0',
        sm: '6px',
        md: '10px',
        lg: '14px',
        xl: '18px',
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
    whatsappSupport: true,
    aiRecommendations: true,
  },
  
  pages: createDefaultLayouts('toys-premium'),
};

// Toys Fun - Inspired by Mumzworld, Carter's
export const toysFun: ProductionTheme = {
  id: 'toys-fun',
  name: 'Toys Fun',
  description: 'Colorful, family-oriented design with practical shopping features',
  category: 'toys',
  version: '1.0.0',
  isDefault: false,
  isPremium: true,
  thumbnail: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=1200',
    'https://images.unsplash.com/photo-1545558014-8692077e9b5c?w=1200',
  ],
  inspirations: ['Mumzworld', "Carter's", 'The Children\'s Place', 'Gymboree'],
  
  tokens: {
    colors: {
      primary: '265 65% 55%', // Vibrant purple
      primaryForeground: '0 0% 100%',
      secondary: '265 30% 96%',
      secondaryForeground: '265 50% 25%',
      accent: '45 95% 55%', // Bright yellow
      accentForeground: '45 60% 15%',
      background: '0 0% 100%',
      foreground: '265 25% 15%',
      card: '0 0% 100%',
      cardForeground: '265 25% 15%',
      muted: '265 15% 96%',
      mutedForeground: '265 12% 45%',
      border: '265 12% 91%',
      input: '265 12% 95%',
      ring: '265 65% 55%',
      success: '160 65% 45%',
      warning: '45 95% 50%',
      error: '0 75% 55%',
      info: '200 75% 50%',
      highlight: '45 75% 92%',
      subtle: '265 15% 98%',
    },
    typography: {
      displayFont: '"Fredoka One", "Comic Sans MS", cursive',
      headingFont: '"Quicksand", "Inter", system-ui, sans-serif',
      bodyFont: '"Quicksand", "Inter", system-ui, sans-serif',
      monoFont: '"JetBrains Mono", monospace',
      letterSpacing: {
        tight: '-0.02em',
        normal: '0',
        wide: '0.05em',
        wider: '0.1em',
      },
    },
    layout: {
      containerMaxWidth: '1440px',
      sectionPadding: '56px',
      gridGap: '16px',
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
    megaMenu: true,
    searchStyle: 'inline',
    quickView: true,
    wishlist: true,
    compare: true,
    productZoom: true,
    stickyAddToCart: true,
    productGridColumns: 5,
    infiniteScroll: true,
    reviews: true,
    socialShare: true,
    whatsappSupport: true,
    aiRecommendations: true,
  },
  
  pages: createDefaultLayouts('toys-fun'),
};

export const toysThemes = [toysPlayful, toysPremium, toysFun];
