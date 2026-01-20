// Production Themes - Kids & Toys Category
// Cloned from: Mumzworld, Primary, Rockets of Awesome

import { ProductionTheme } from '../types';
import { createDefaultLayouts } from '../utils';

// Mumzworld Clone - Family-oriented comprehensive baby/kids marketplace
export const toysMumzworld: ProductionTheme = {
  id: 'toys-mumzworld',
  name: 'Mumzworld',
  description: 'Family-oriented marketplace with age-based navigation, registry features, and parent-friendly UX',
  category: 'toys',
  version: '1.0.0',
  isDefault: true,
  isPremium: false,
  thumbnail: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=1200',
    'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=1200',
  ],
  inspirations: ['Mumzworld', "Carter's", "Babies R Us", 'buybuy BABY'],
  
  tokens: {
    colors: {
      // Mumzworld: Soft pink/coral primary with warm, family-friendly palette
      primary: '340 70% 52%', // Mumzworld pink (#E83A6E)
      primaryForeground: '0 0% 100%',
      secondary: '340 30% 96%', // Soft pink tint
      secondaryForeground: '340 50% 25%',
      accent: '180 55% 45%', // Teal for boys/neutral
      accentForeground: '0 0% 100%',
      background: '0 0% 100%',
      foreground: '340 20% 15%',
      card: '0 0% 100%',
      cardForeground: '340 20% 15%',
      muted: '340 15% 96%',
      mutedForeground: '340 12% 48%',
      border: '340 10% 90%',
      input: '340 10% 95%',
      ring: '340 70% 52%',
      success: '160 60% 42%',
      warning: '45 95% 55%',
      error: '0 75% 55%',
      info: '200 75% 50%',
      highlight: '340 55% 94%',
      subtle: '340 15% 98%',
    },
    typography: {
      // Mumzworld: Friendly, readable fonts for parents
      displayFont: '"Quicksand", "Inter", system-ui, sans-serif',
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
      containerMaxWidth: '1440px',
      sectionPadding: '56px',
      gridGap: '20px',
      borderRadius: {
        none: '0',
        sm: '8px',
        md: '12px',
        lg: '16px',
        xl: '20px',
        full: '9999px',
      },
    },
  },
  
  features: {
    stickyHeader: true,
    transparentHeader: false,
    megaMenu: true, // Age-based and category mega menu
    searchStyle: 'inline',
    quickView: true,
    wishlist: true,
    compare: true, // Compare products for parent research
    productZoom: true,
    stickyAddToCart: true,
    productGridColumns: 4,
    infiniteScroll: true,
    reviews: true,
    socialShare: true,
    whatsappSupport: true,
    aiRecommendations: true, // Age-appropriate recommendations
  },
  
  pages: createDefaultLayouts('toys-mumzworld'),
};

// Primary Clone - Simple, colorful kids apparel with bold simplicity
export const toysPrimary: ProductionTheme = {
  id: 'toys-primary',
  name: 'Primary',
  description: 'Bold, colorful kids apparel with simple navigation, gender-neutral options, and playful energy',
  category: 'toys',
  version: '1.0.0',
  isDefault: false,
  isPremium: false,
  thumbnail: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=1200',
    'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=1200',
  ],
  inspirations: ['Primary', 'Maisonette', 'Hanna Andersson', 'Mini Boden'],
  
  tokens: {
    colors: {
      // Primary: Bold primary colors (true to brand name)
      primary: '210 95% 48%', // Primary blue (#0066CC)
      primaryForeground: '0 0% 100%',
      secondary: '45 100% 50%', // Bright yellow
      secondaryForeground: '45 70% 15%',
      accent: '350 85% 55%', // Bold red
      accentForeground: '0 0% 100%',
      background: '0 0% 100%',
      foreground: '210 30% 12%',
      card: '0 0% 100%',
      cardForeground: '210 30% 12%',
      muted: '210 20% 96%',
      mutedForeground: '210 15% 45%',
      border: '210 15% 90%',
      input: '210 15% 95%',
      ring: '210 95% 48%',
      success: '140 70% 45%', // Bright green
      warning: '45 100% 50%',
      error: '350 85% 55%',
      info: '210 95% 48%',
      highlight: '45 90% 92%',
      subtle: '210 20% 98%',
    },
    typography: {
      // Primary: Clean, bold, child-friendly
      displayFont: '"Baloo 2", "Comic Sans MS", cursive',
      headingFont: '"Nunito", "Inter", system-ui, sans-serif',
      bodyFont: '"Nunito", "Inter", system-ui, sans-serif',
      monoFont: '"JetBrains Mono", monospace',
      letterSpacing: {
        tight: '-0.01em',
        normal: '0',
        wide: '0.03em',
        wider: '0.06em',
      },
    },
    layout: {
      containerMaxWidth: '1360px',
      sectionPadding: '64px',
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
    megaMenu: false, // Simple navigation (brand's approach)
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
    whatsappSupport: false,
    aiRecommendations: true,
  },
  
  pages: createDefaultLayouts('toys-primary'),
};

// Rockets of Awesome Clone - Vibrant subscription-first kids fashion
export const toysRockets: ProductionTheme = {
  id: 'toys-rockets-awesome',
  name: 'Rockets of Awesome',
  description: 'Vibrant kids fashion with subscription focus, style quizzes, and adventure-driven branding',
  category: 'toys',
  version: '1.0.0',
  isDefault: false,
  isPremium: true,
  thumbnail: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=600',
  previewImages: [
    'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=1200',
    'https://images.unsplash.com/photo-1545558014-8692077e9b5c?w=1200',
  ],
  inspirations: ['Rockets of Awesome', 'Stitch Fix Kids', 'Tea Collection', 'Kidbox'],
  
  tokens: {
    colors: {
      // Rockets: Deep navy with electric accents
      primary: '230 65% 28%', // Deep navy (#1C2A5C)
      primaryForeground: '0 0% 100%',
      secondary: '45 100% 52%', // Electric yellow
      secondaryForeground: '230 50% 15%',
      accent: '340 85% 58%', // Vibrant pink/magenta
      accentForeground: '0 0% 100%',
      background: '0 0% 100%',
      foreground: '230 40% 12%',
      card: '0 0% 100%',
      cardForeground: '230 40% 12%',
      muted: '230 15% 96%',
      mutedForeground: '230 15% 45%',
      border: '230 12% 90%',
      input: '230 12% 95%',
      ring: '230 65% 28%',
      success: '160 70% 42%',
      warning: '45 100% 52%',
      error: '0 80% 55%',
      info: '200 80% 50%',
      highlight: '45 85% 92%',
      subtle: '230 15% 98%',
    },
    typography: {
      // Rockets: Bold, playful display with clean body
      displayFont: '"Fredoka One", "Comic Sans MS", cursive',
      headingFont: '"Poppins", "Inter", system-ui, sans-serif',
      bodyFont: '"Poppins", "Inter", system-ui, sans-serif',
      monoFont: '"JetBrains Mono", monospace',
      letterSpacing: {
        tight: '-0.02em',
        normal: '0',
        wide: '0.05em',
        wider: '0.1em',
      },
    },
    layout: {
      containerMaxWidth: '1400px',
      sectionPadding: '72px',
      gridGap: '24px',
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
    whatsappSupport: false,
    aiRecommendations: true, // Style preference based
  },
  
  pages: createDefaultLayouts('toys-rockets-awesome'),
};

export const toysThemes = [toysMumzworld, toysPrimary, toysRockets];
