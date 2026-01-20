// Production Themes Index
// Exports all production-ready themes

import { fashionThemes } from './presets/fashion';
import { electronicsThemes } from './presets/electronics';
import { beautyThemes } from './presets/beauty';
import { ProductionTheme, ThemeCategoryId } from './types';

// Placeholder themes for remaining categories (to be expanded)
const jewelryThemes: ProductionTheme[] = [];
const foodThemes: ProductionTheme[] = [];
const homeThemes: ProductionTheme[] = [];
const toysThemes: ProductionTheme[] = [];

// All themes registry
export const allProductionThemes: ProductionTheme[] = [
  ...fashionThemes,
  ...electronicsThemes,
  ...beautyThemes,
  ...jewelryThemes,
  ...foodThemes,
  ...homeThemes,
  ...toysThemes,
];

// Get themes by category
export const getThemesByCategory = (category: ThemeCategoryId): ProductionTheme[] => {
  return allProductionThemes.filter(theme => theme.category === category);
};

// Get theme by ID
export const getThemeById = (id: string): ProductionTheme | undefined => {
  return allProductionThemes.find(theme => theme.id === id);
};

// Get default theme for category
export const getDefaultThemeForCategory = (category: ThemeCategoryId): ProductionTheme | undefined => {
  return allProductionThemes.find(theme => theme.category === category && theme.isDefault);
};

// Re-export types and utilities
export * from './types';
export * from './categories';
export * from './utils';
