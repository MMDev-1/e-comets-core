// Base design tokens shared across all themes
import { DesignTokens, SpacingTokens, BorderTokens, ShadowTokens, AnimationTokens, TypographyTokens } from '../types';

// Shared spacing system (8px base unit)
export const baseSpacing: SpacingTokens = {
  unit: 8,
  scale: [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 64],
  containerMaxWidth: '1440px',
  containerPadding: '1.5rem',
  sectionGap: '4rem',
  gridGap: '1.5rem',
};

// Shared border system
export const baseBorders: BorderTokens = {
  radius: {
    none: '0',
    sm: '0.25rem',
    md: '0.5rem',
    lg: '0.75rem',
    xl: '1rem',
    full: '9999px',
  },
  width: {
    thin: '1px',
    normal: '2px',
    thick: '4px',
  },
};

// Shared shadow system
export const baseShadows: ShadowTokens = {
  none: 'none',
  sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
  xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
  inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
  glow: '0 0 20px rgb(var(--primary) / 0.3)',
};

// Shared animation system
export const baseAnimations: AnimationTokens = {
  duration: {
    fast: '150ms',
    normal: '300ms',
    slow: '500ms',
  },
  easing: {
    ease: 'ease',
    easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
    easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
    spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  },
};

// Base typography (can be overridden per theme)
export const baseTypography: TypographyTokens = {
  displayFont: 'Playfair Display, Georgia, serif',
  headingFont: 'Inter, system-ui, sans-serif',
  bodyFont: 'Inter, system-ui, sans-serif',
  fontSizes: {
    xs: '0.75rem',
    sm: '0.875rem',
    base: '1rem',
    lg: '1.125rem',
    xl: '1.25rem',
    '2xl': '1.5rem',
    '3xl': '1.875rem',
    '4xl': '2.25rem',
    '5xl': '3rem',
    '6xl': '3.75rem',
  },
  fontWeights: {
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  lineHeights: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
  },
  letterSpacing: {
    tight: '-0.025em',
    normal: '0',
    wide: '0.025em',
    wider: '0.05em',
  },
};

// Helper to merge base tokens with theme-specific tokens
export function createThemeTokens(themeColors: DesignTokens['colors'], themeTypography?: Partial<TypographyTokens>): DesignTokens {
  return {
    colors: themeColors,
    typography: { ...baseTypography, ...themeTypography },
    spacing: baseSpacing,
    borders: baseBorders,
    shadows: baseShadows,
    animations: baseAnimations,
  };
}
