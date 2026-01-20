// Main Theme System Export
// Aggregates all production themes and utilities

import { ProductionTheme, ThemeCategoryId } from './types';
import { fashionThemes } from './presets/fashion';
import { electronicsThemes } from './presets/electronics';
import { beautyThemes } from './presets/beauty';
import { jewelryThemes } from './presets/jewelry';
import { foodThemes } from './presets/food';
import { homeThemes } from './presets/home';
import { toysThemes } from './presets/toys';

// ============================================
// All Production Themes (21 total - 3 per category)
// ============================================

export const allProductionThemes: ProductionTheme[] = [
  ...fashionThemes,
  ...electronicsThemes,
  ...beautyThemes,
  ...jewelryThemes,
  ...foodThemes,
  ...homeThemes,
  ...toysThemes,
];

// ============================================
// Theme Lookup Functions
// ============================================

export function getThemesByCategory(categoryId: ThemeCategoryId): ProductionTheme[] {
  return allProductionThemes.filter(theme => theme.category === categoryId);
}

export function getThemeById(themeId: string): ProductionTheme | undefined {
  return allProductionThemes.find(theme => theme.id === themeId);
}

export function getDefaultThemeForCategory(categoryId: ThemeCategoryId): ProductionTheme | undefined {
  return allProductionThemes.find(theme => theme.category === categoryId && theme.isDefault);
}

export function getAllThemeIds(): string[] {
  return allProductionThemes.map(theme => theme.id);
}

export function getPremiumThemes(): ProductionTheme[] {
  return allProductionThemes.filter(theme => theme.isPremium);
}

export function getFreeThemes(): ProductionTheme[] {
  return allProductionThemes.filter(theme => !theme.isPremium);
}

// ============================================
// Re-exports
// ============================================

export * from './types';
export * from './categories';
export * from './utils';
export * from './unifiedSections';
export { applyProductionTheme, removeThemeStyles, applyThemeById } from './applyTheme';
export { fashionThemes } from './presets/fashion';
export { electronicsThemes } from './presets/electronics';
export { beautyThemes } from './presets/beauty';
export { jewelryThemes } from './presets/jewelry';
export { foodThemes } from './presets/food';
export { homeThemes } from './presets/home';
export { toysThemes } from './presets/toys';
