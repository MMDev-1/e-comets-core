// Theme Presets
// Opinionated theme configurations for each business type

import { ThemePreset, ThemePresetId, ThemeTokens, SectionType } from '../types';

// Base token factory
function createBaseTokens(overrides: Partial<ThemeTokens>): ThemeTokens {
  const base: ThemeTokens = {
    colors: {
      primary: '0 0% 9%',
      primaryForeground: '0 0% 98%',
      secondary: '0 0% 96%',
      secondaryForeground: '0 0% 9%',
      accent: '0 0% 96%',
      accentForeground: '0 0% 9%',
      background: '0 0% 100%',
      foreground: '0 0% 9%',
      muted: '0 0% 96%',
      mutedForeground: '0 0% 45%',
      card: '0 0% 100%',
      cardForeground: '0 0% 9%',
      border: '0 0% 90%',
      success: '142 76% 36%',
      warning: '38 92% 50%',
      error: '0 84% 60%',
    },
    typography: {
      displayFont: 'Inter, system-ui, sans-serif',
      headingFont: 'Inter, system-ui, sans-serif',
      bodyFont: 'Inter, system-ui, sans-serif',
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
      },
      fontWeight: {
        light: 300,
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
      },
      letterSpacing: {
        tight: '-0.025em',
        normal: '0',
        wide: '0.05em',
      },
    },
    spacing: {
      containerMaxWidth: '1440px',
      sectionPadding: '80px',
      gridGap: '24px',
    },
    borders: {
      radius: {
        none: '0',
        sm: '4px',
        md: '8px',
        lg: '12px',
        xl: '16px',
        full: '9999px',
      },
    },
    shadows: {
      sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
      md: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
      lg: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
      xl: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
    },
  };

  return {
    ...base,
    colors: { ...base.colors, ...overrides.colors },
    typography: { ...base.typography, ...overrides.typography },
    spacing: { ...base.spacing, ...overrides.spacing },
    borders: { ...base.borders, ...overrides.borders },
    shadows: { ...base.shadows, ...overrides.shadows },
  };
}

// ===================
// FASHION THEMES
// ===================

export const fashionLuxeTheme: ThemePreset = {
  id: 'fashion-luxe',
  name: 'Luxe',
  description: 'Elegant and sophisticated, inspired by high-end fashion houses',
  previewImage: '/themes/fashion-luxe.jpg',
  businessType: 'fashion',
  tokens: createBaseTokens({
    colors: {
      primary: '0 0% 5%',
      primaryForeground: '0 0% 98%',
      secondary: '0 0% 95%',
      secondaryForeground: '0 0% 5%',
      accent: '30 6% 25%',
      accentForeground: '0 0% 98%',
      background: '0 0% 100%',
      foreground: '0 0% 5%',
      muted: '0 0% 96%',
      mutedForeground: '0 0% 40%',
      card: '0 0% 100%',
      cardForeground: '0 0% 5%',
      border: '0 0% 92%',
      success: '142 76% 36%',
      warning: '38 92% 50%',
      error: '0 84% 60%',
    },
    typography: {
      displayFont: '"Playfair Display", Georgia, serif',
      headingFont: '"Playfair Display", Georgia, serif',
      bodyFont: 'Inter, system-ui, sans-serif',
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
        '4xl': '2.5rem',
      },
      fontWeight: {
        light: 300,
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
      },
      letterSpacing: {
        tight: '-0.02em',
        normal: '0',
        wide: '0.1em',
      },
    },
  }),
  defaultSections: ['hero-banner', 'category-grid', 'featured-products', 'lookbook', 'testimonials', 'newsletter', 'trust-badges'],
  lockedStructure: false,
};

export const fashionMinimalTheme: ThemePreset = {
  id: 'fashion-minimal',
  name: 'Minimal',
  description: 'Clean and modern, inspired by Scandinavian design',
  previewImage: '/themes/fashion-minimal.jpg',
  businessType: 'fashion',
  tokens: createBaseTokens({
    colors: {
      primary: '0 0% 9%',
      primaryForeground: '0 0% 98%',
      secondary: '0 0% 96%',
      secondaryForeground: '0 0% 9%',
      accent: '0 0% 45%',
      accentForeground: '0 0% 98%',
      background: '0 0% 100%',
      foreground: '0 0% 9%',
      muted: '0 0% 96%',
      mutedForeground: '0 0% 45%',
      card: '0 0% 100%',
      cardForeground: '0 0% 9%',
      border: '0 0% 92%',
      success: '142 76% 36%',
      warning: '38 92% 50%',
      error: '0 84% 60%',
    },
    typography: {
      displayFont: 'Inter, system-ui, sans-serif',
      headingFont: 'Inter, system-ui, sans-serif',
      bodyFont: 'Inter, system-ui, sans-serif',
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
      },
      fontWeight: {
        light: 300,
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
      },
      letterSpacing: {
        tight: '-0.025em',
        normal: '0',
        wide: '0.025em',
      },
    },
  }),
  defaultSections: ['hero-banner', 'category-grid', 'featured-products', 'testimonials', 'newsletter', 'trust-badges'],
  lockedStructure: false,
};

// ===================
// BEAUTY THEMES
// ===================

export const beautyGlowTheme: ThemePreset = {
  id: 'beauty-glow',
  name: 'Glow',
  description: 'Soft and radiant, with rose gold accents',
  previewImage: '/themes/beauty-glow.jpg',
  businessType: 'beauty',
  tokens: createBaseTokens({
    colors: {
      primary: '350 80% 60%',
      primaryForeground: '0 0% 100%',
      secondary: '350 30% 96%',
      secondaryForeground: '350 80% 30%',
      accent: '30 50% 70%',
      accentForeground: '30 50% 20%',
      background: '350 20% 99%',
      foreground: '350 10% 15%',
      muted: '350 20% 96%',
      mutedForeground: '350 10% 45%',
      card: '0 0% 100%',
      cardForeground: '350 10% 15%',
      border: '350 20% 92%',
      success: '142 76% 36%',
      warning: '38 92% 50%',
      error: '0 84% 60%',
    },
    typography: {
      displayFont: '"Cormorant Garamond", Georgia, serif',
      headingFont: '"Cormorant Garamond", Georgia, serif',
      bodyFont: '"DM Sans", system-ui, sans-serif',
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
      },
      fontWeight: {
        light: 300,
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
      },
      letterSpacing: {
        tight: '0',
        normal: '0.01em',
        wide: '0.05em',
      },
    },
  }),
  defaultSections: ['hero-banner', 'category-grid', 'featured-products', 'ingredient-spotlight', 'testimonials', 'newsletter', 'trust-badges'],
  lockedStructure: false,
};

export const beautyCleanTheme: ThemePreset = {
  id: 'beauty-clean',
  name: 'Clean',
  description: 'Minimal and clinical, focused on transparency',
  previewImage: '/themes/beauty-clean.jpg',
  businessType: 'beauty',
  tokens: createBaseTokens({
    colors: {
      primary: '160 50% 35%',
      primaryForeground: '0 0% 100%',
      secondary: '160 20% 96%',
      secondaryForeground: '160 50% 25%',
      accent: '160 30% 45%',
      accentForeground: '0 0% 100%',
      background: '0 0% 100%',
      foreground: '160 10% 15%',
      muted: '160 10% 96%',
      mutedForeground: '160 10% 45%',
      card: '0 0% 100%',
      cardForeground: '160 10% 15%',
      border: '160 10% 90%',
      success: '142 76% 36%',
      warning: '38 92% 50%',
      error: '0 84% 60%',
    },
    typography: {
      displayFont: 'Inter, system-ui, sans-serif',
      headingFont: 'Inter, system-ui, sans-serif',
      bodyFont: 'Inter, system-ui, sans-serif',
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
      },
      fontWeight: {
        light: 300,
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
      },
      letterSpacing: {
        tight: '-0.025em',
        normal: '0',
        wide: '0.025em',
      },
    },
  }),
  defaultSections: ['hero-banner', 'category-grid', 'featured-products', 'testimonials', 'newsletter', 'trust-badges'],
  lockedStructure: false,
};

// ===================
// ELECTRONICS THEMES
// ===================

export const electronicsTechTheme: ThemePreset = {
  id: 'electronics-tech',
  name: 'Tech',
  description: 'Bold and futuristic, with dark mode aesthetics',
  previewImage: '/themes/electronics-tech.jpg',
  businessType: 'electronics',
  tokens: createBaseTokens({
    colors: {
      primary: '210 100% 50%',
      primaryForeground: '0 0% 100%',
      secondary: '210 20% 15%',
      secondaryForeground: '0 0% 100%',
      accent: '180 100% 40%',
      accentForeground: '0 0% 100%',
      background: '220 15% 8%',
      foreground: '0 0% 95%',
      muted: '220 15% 15%',
      mutedForeground: '0 0% 60%',
      card: '220 15% 12%',
      cardForeground: '0 0% 95%',
      border: '220 15% 20%',
      success: '142 76% 36%',
      warning: '38 92% 50%',
      error: '0 84% 60%',
    },
    typography: {
      displayFont: '"Space Grotesk", system-ui, sans-serif',
      headingFont: '"Space Grotesk", system-ui, sans-serif',
      bodyFont: 'Inter, system-ui, sans-serif',
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.5rem',
      },
      fontWeight: {
        light: 300,
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
      },
      letterSpacing: {
        tight: '-0.02em',
        normal: '0',
        wide: '0.05em',
      },
    },
  }),
  defaultSections: ['hero-banner', 'category-grid', 'featured-products', 'spec-comparison', 'testimonials', 'newsletter', 'trust-badges'],
  lockedStructure: false,
};

export const electronicsMinimalTheme: ThemePreset = {
  id: 'electronics-minimal',
  name: 'Minimal',
  description: 'Clean Apple-inspired design',
  previewImage: '/themes/electronics-minimal.jpg',
  businessType: 'electronics',
  tokens: createBaseTokens({
    colors: {
      primary: '0 0% 9%',
      primaryForeground: '0 0% 100%',
      secondary: '0 0% 96%',
      secondaryForeground: '0 0% 9%',
      accent: '210 100% 50%',
      accentForeground: '0 0% 100%',
      background: '0 0% 100%',
      foreground: '0 0% 9%',
      muted: '0 0% 96%',
      mutedForeground: '0 0% 45%',
      card: '0 0% 100%',
      cardForeground: '0 0% 9%',
      border: '0 0% 92%',
      success: '142 76% 36%',
      warning: '38 92% 50%',
      error: '0 84% 60%',
    },
    typography: {
      displayFont: '"SF Pro Display", -apple-system, system-ui, sans-serif',
      headingFont: '"SF Pro Display", -apple-system, system-ui, sans-serif',
      bodyFont: '"SF Pro Text", -apple-system, system-ui, sans-serif',
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
      },
      fontWeight: {
        light: 300,
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
      },
      letterSpacing: {
        tight: '-0.025em',
        normal: '0',
        wide: '0.025em',
      },
    },
  }),
  defaultSections: ['hero-banner', 'category-grid', 'featured-products', 'testimonials', 'newsletter', 'trust-badges'],
  lockedStructure: false,
};

// ===================
// FOOD THEMES
// ===================

export const foodWarmTheme: ThemePreset = {
  id: 'food-warm',
  name: 'Warm',
  description: 'Rustic and appetizing with warm tones',
  previewImage: '/themes/food-warm.jpg',
  businessType: 'food',
  tokens: createBaseTokens({
    colors: {
      primary: '25 90% 50%',
      primaryForeground: '0 0% 100%',
      secondary: '30 30% 95%',
      secondaryForeground: '25 90% 30%',
      accent: '45 80% 45%',
      accentForeground: '0 0% 100%',
      background: '30 20% 98%',
      foreground: '25 30% 15%',
      muted: '30 20% 94%',
      mutedForeground: '25 10% 45%',
      card: '0 0% 100%',
      cardForeground: '25 30% 15%',
      border: '30 20% 88%',
      success: '142 76% 36%',
      warning: '38 92% 50%',
      error: '0 84% 60%',
    },
    typography: {
      displayFont: '"Playfair Display", Georgia, serif',
      headingFont: '"Playfair Display", Georgia, serif',
      bodyFont: '"Lora", Georgia, serif',
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
      },
      fontWeight: {
        light: 300,
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
      },
      letterSpacing: {
        tight: '0',
        normal: '0.01em',
        wide: '0.05em',
      },
    },
  }),
  defaultSections: ['hero-banner', 'menu-showcase', 'chef-pick', 'testimonials', 'reservation-cta', 'newsletter', 'trust-badges'],
  lockedStructure: false,
};

export const foodFreshTheme: ThemePreset = {
  id: 'food-fresh',
  name: 'Fresh',
  description: 'Clean and modern for healthy food brands',
  previewImage: '/themes/food-fresh.jpg',
  businessType: 'food',
  tokens: createBaseTokens({
    colors: {
      primary: '142 70% 40%',
      primaryForeground: '0 0% 100%',
      secondary: '142 30% 96%',
      secondaryForeground: '142 70% 25%',
      accent: '80 60% 45%',
      accentForeground: '0 0% 100%',
      background: '0 0% 100%',
      foreground: '142 20% 15%',
      muted: '142 15% 96%',
      mutedForeground: '142 10% 45%',
      card: '0 0% 100%',
      cardForeground: '142 20% 15%',
      border: '142 15% 90%',
      success: '142 76% 36%',
      warning: '38 92% 50%',
      error: '0 84% 60%',
    },
    typography: {
      displayFont: '"DM Sans", system-ui, sans-serif',
      headingFont: '"DM Sans", system-ui, sans-serif',
      bodyFont: '"DM Sans", system-ui, sans-serif',
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
      },
      fontWeight: {
        light: 300,
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
      },
      letterSpacing: {
        tight: '-0.02em',
        normal: '0',
        wide: '0.02em',
      },
    },
  }),
  defaultSections: ['hero-banner', 'category-grid', 'featured-products', 'testimonials', 'newsletter', 'trust-badges'],
  lockedStructure: false,
};

// ===================
// JEWELRY THEMES
// ===================

export const jewelryLuxuryTheme: ThemePreset = {
  id: 'jewelry-luxury',
  name: 'Luxury',
  description: 'Opulent with gold accents and dark backgrounds',
  previewImage: '/themes/jewelry-luxury.jpg',
  businessType: 'jewelry',
  tokens: createBaseTokens({
    colors: {
      primary: '45 80% 50%',
      primaryForeground: '0 0% 5%',
      secondary: '0 0% 10%',
      secondaryForeground: '45 80% 50%',
      accent: '45 70% 60%',
      accentForeground: '0 0% 5%',
      background: '0 0% 5%',
      foreground: '0 0% 95%',
      muted: '0 0% 12%',
      mutedForeground: '0 0% 60%',
      card: '0 0% 8%',
      cardForeground: '0 0% 95%',
      border: '0 0% 18%',
      success: '142 76% 36%',
      warning: '38 92% 50%',
      error: '0 84% 60%',
    },
    typography: {
      displayFont: '"Cormorant Garamond", Georgia, serif',
      headingFont: '"Cormorant Garamond", Georgia, serif',
      bodyFont: '"Raleway", system-ui, sans-serif',
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
        '4xl': '2.5rem',
      },
      fontWeight: {
        light: 300,
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
      },
      letterSpacing: {
        tight: '0',
        normal: '0.02em',
        wide: '0.15em',
      },
    },
  }),
  defaultSections: ['hero-banner', 'category-grid', 'featured-products', 'materials-story', 'craftsmanship', 'testimonials', 'newsletter', 'trust-badges'],
  lockedStructure: false,
};

export const jewelryModernTheme: ThemePreset = {
  id: 'jewelry-modern',
  name: 'Modern',
  description: 'Contemporary minimalism with subtle elegance',
  previewImage: '/themes/jewelry-modern.jpg',
  businessType: 'jewelry',
  tokens: createBaseTokens({
    colors: {
      primary: '0 0% 9%',
      primaryForeground: '0 0% 98%',
      secondary: '0 0% 96%',
      secondaryForeground: '0 0% 9%',
      accent: '45 50% 60%',
      accentForeground: '0 0% 9%',
      background: '0 0% 100%',
      foreground: '0 0% 9%',
      muted: '0 0% 96%',
      mutedForeground: '0 0% 45%',
      card: '0 0% 100%',
      cardForeground: '0 0% 9%',
      border: '0 0% 92%',
      success: '142 76% 36%',
      warning: '38 92% 50%',
      error: '0 84% 60%',
    },
    typography: {
      displayFont: '"Josefin Sans", system-ui, sans-serif',
      headingFont: '"Josefin Sans", system-ui, sans-serif',
      bodyFont: 'Inter, system-ui, sans-serif',
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
      },
      fontWeight: {
        light: 300,
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
      },
      letterSpacing: {
        tight: '-0.01em',
        normal: '0.02em',
        wide: '0.1em',
      },
    },
  }),
  defaultSections: ['hero-banner', 'category-grid', 'featured-products', 'testimonials', 'newsletter', 'trust-badges'],
  lockedStructure: false,
};

// ===================
// HOME THEMES
// ===================

export const homeCozyTheme: ThemePreset = {
  id: 'home-cozy',
  name: 'Cozy',
  description: 'Warm and inviting with natural tones',
  previewImage: '/themes/home-cozy.jpg',
  businessType: 'home',
  tokens: createBaseTokens({
    colors: {
      primary: '30 30% 35%',
      primaryForeground: '0 0% 98%',
      secondary: '30 20% 95%',
      secondaryForeground: '30 30% 25%',
      accent: '90 30% 45%',
      accentForeground: '0 0% 98%',
      background: '30 15% 98%',
      foreground: '30 20% 15%',
      muted: '30 15% 94%',
      mutedForeground: '30 10% 45%',
      card: '0 0% 100%',
      cardForeground: '30 20% 15%',
      border: '30 15% 88%',
      success: '142 76% 36%',
      warning: '38 92% 50%',
      error: '0 84% 60%',
    },
    typography: {
      displayFont: '"Libre Baskerville", Georgia, serif',
      headingFont: '"Libre Baskerville", Georgia, serif',
      bodyFont: '"Source Sans Pro", system-ui, sans-serif',
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
      },
      fontWeight: {
        light: 300,
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
      },
      letterSpacing: {
        tight: '0',
        normal: '0.01em',
        wide: '0.03em',
      },
    },
  }),
  defaultSections: ['hero-banner', 'category-grid', 'featured-products', 'collection-by-room', 'sustainability', 'testimonials', 'newsletter', 'trust-badges'],
  lockedStructure: false,
};

export const homeScandinavianTheme: ThemePreset = {
  id: 'home-scandinavian',
  name: 'Scandinavian',
  description: 'Nordic minimalism with clean lines',
  previewImage: '/themes/home-scandinavian.jpg',
  businessType: 'home',
  tokens: createBaseTokens({
    colors: {
      primary: '0 0% 15%',
      primaryForeground: '0 0% 98%',
      secondary: '0 0% 96%',
      secondaryForeground: '0 0% 15%',
      accent: '200 20% 60%',
      accentForeground: '0 0% 98%',
      background: '0 0% 98%',
      foreground: '0 0% 15%',
      muted: '0 0% 94%',
      mutedForeground: '0 0% 45%',
      card: '0 0% 100%',
      cardForeground: '0 0% 15%',
      border: '0 0% 90%',
      success: '142 76% 36%',
      warning: '38 92% 50%',
      error: '0 84% 60%',
    },
    typography: {
      displayFont: '"Poppins", system-ui, sans-serif',
      headingFont: '"Poppins", system-ui, sans-serif',
      bodyFont: '"Poppins", system-ui, sans-serif',
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
      },
      fontWeight: {
        light: 300,
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
      },
      letterSpacing: {
        tight: '-0.02em',
        normal: '0',
        wide: '0.02em',
      },
    },
  }),
  defaultSections: ['hero-banner', 'category-grid', 'featured-products', 'testimonials', 'newsletter', 'trust-badges'],
  lockedStructure: false,
};

// ===================
// KIDS THEMES
// ===================

export const kidsPlayfulTheme: ThemePreset = {
  id: 'kids-playful',
  name: 'Playful',
  description: 'Bright and fun with bold colors',
  previewImage: '/themes/kids-playful.jpg',
  businessType: 'kids',
  tokens: createBaseTokens({
    colors: {
      primary: '280 70% 55%',
      primaryForeground: '0 0% 100%',
      secondary: '180 70% 50%',
      secondaryForeground: '0 0% 100%',
      accent: '45 90% 55%',
      accentForeground: '0 0% 15%',
      background: '0 0% 100%',
      foreground: '260 20% 20%',
      muted: '280 30% 96%',
      mutedForeground: '260 10% 45%',
      card: '0 0% 100%',
      cardForeground: '260 20% 20%',
      border: '280 20% 90%',
      success: '142 76% 36%',
      warning: '38 92% 50%',
      error: '0 84% 60%',
    },
    typography: {
      displayFont: '"Baloo 2", cursive, system-ui, sans-serif',
      headingFont: '"Baloo 2", cursive, system-ui, sans-serif',
      bodyFont: '"Nunito", system-ui, sans-serif',
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
      },
      fontWeight: {
        light: 300,
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
      },
      letterSpacing: {
        tight: '0',
        normal: '0.01em',
        wide: '0.02em',
      },
    },
  }),
  defaultSections: ['hero-banner', 'age-filter', 'featured-products', 'category-grid', 'safety-badges', 'testimonials', 'newsletter', 'trust-badges'],
  lockedStructure: false,
};

export const kidsSoftTheme: ThemePreset = {
  id: 'kids-soft',
  name: 'Soft',
  description: 'Gentle pastels for baby and toddler brands',
  previewImage: '/themes/kids-soft.jpg',
  businessType: 'kids',
  tokens: createBaseTokens({
    colors: {
      primary: '210 60% 70%',
      primaryForeground: '0 0% 100%',
      secondary: '330 60% 85%',
      secondaryForeground: '330 40% 30%',
      accent: '120 40% 75%',
      accentForeground: '120 40% 25%',
      background: '0 0% 99%',
      foreground: '210 20% 25%',
      muted: '210 30% 96%',
      mutedForeground: '210 10% 50%',
      card: '0 0% 100%',
      cardForeground: '210 20% 25%',
      border: '210 20% 92%',
      success: '142 76% 36%',
      warning: '38 92% 50%',
      error: '0 84% 60%',
    },
    typography: {
      displayFont: '"Quicksand", system-ui, sans-serif',
      headingFont: '"Quicksand", system-ui, sans-serif',
      bodyFont: '"Quicksand", system-ui, sans-serif',
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
      },
      fontWeight: {
        light: 300,
        normal: 400,
        medium: 500,
        semibold: 600,
        bold: 700,
      },
      letterSpacing: {
        tight: '0',
        normal: '0.01em',
        wide: '0.02em',
      },
    },
  }),
  defaultSections: ['hero-banner', 'age-filter', 'featured-products', 'category-grid', 'safety-badges', 'testimonials', 'newsletter', 'trust-badges'],
  lockedStructure: false,
};

// ===================
// THEME REGISTRY
// ===================

export const themePresetRegistry: Record<ThemePresetId, ThemePreset> = {
  // Fashion
  'fashion-luxe': fashionLuxeTheme,
  'fashion-minimal': fashionMinimalTheme,
  // Beauty
  'beauty-glow': beautyGlowTheme,
  'beauty-clean': beautyCleanTheme,
  // Electronics
  'electronics-tech': electronicsTechTheme,
  'electronics-minimal': electronicsMinimalTheme,
  // Food
  'food-warm': foodWarmTheme,
  'food-fresh': foodFreshTheme,
  // Jewelry
  'jewelry-luxury': jewelryLuxuryTheme,
  'jewelry-modern': jewelryModernTheme,
  // Home
  'home-cozy': homeCozyTheme,
  'home-scandinavian': homeScandinavianTheme,
  // Kids
  'kids-playful': kidsPlayfulTheme,
  'kids-soft': kidsSoftTheme,
};

// Get theme preset by ID
export function getThemePreset(id: ThemePresetId): ThemePreset | undefined {
  return themePresetRegistry[id];
}

// Get all themes for a business type
export function getThemesForBusinessType(businessType: string): ThemePreset[] {
  return Object.values(themePresetRegistry).filter(
    theme => theme.businessType === businessType
  );
}
