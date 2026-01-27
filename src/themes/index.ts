// Theme System - Main Export
export * from './types';
export * from './presets';

// Theme mapping utilities
export { 
  normalizeThemeId, 
  getThemeDisplayConfig, 
  isValidThemeId, 
  ALL_THEME_IDS, 
  THEME_DISPLAY_CONFIG,
  type StoreTheme,
  type ThemeDisplayConfig 
} from './themeMapping';

// Theme context and application
export { useTheme, ThemeProvider } from './ThemeContext';
export { applyTheme, removeTheme } from './applyTheme';

// Theme Identity System - Category-specific UX expression
export { 
  getThemeIdentity, 
  themeIdentities, 
  type ThemeCategoryIdentity 
} from './themeIdentity';
