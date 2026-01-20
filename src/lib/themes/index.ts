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

// Map business type to category ID
export function mapBusinessTypeToCategory(businessType: string): ThemeCategoryId {
  const mapping: Record<string, ThemeCategoryId> = {
    'fashion': 'fashion',
    'clothing-accessories': 'fashion',
    'electronics': 'electronics',
    'electronics-technology': 'electronics',
    'food': 'food',
    'food-beverages': 'food',
    'beauty': 'beauty',
    'health-beauty': 'beauty',
    'cosmetics': 'beauty',
    'jewelry': 'jewelry',
    'jewelry-watches': 'jewelry',
    'home': 'home',
    'home-garden': 'home',
    'toys': 'toys',
    'toys-baby': 'toys',
    'kids': 'toys',
  };
  return mapping[businessType] || 'fashion';
}

// Get theme for a store based on business type or selected theme ID
export function getThemeForStore(selectedThemeId?: string, businessType?: string): ProductionTheme | undefined {
  // First try selected theme ID
  if (selectedThemeId) {
    const theme = getThemeById(selectedThemeId);
    if (theme) return theme;
  }
  
  // Fall back to default theme for business type
  if (businessType) {
    const category = mapBusinessTypeToCategory(businessType);
    return getDefaultThemeForCategory(category);
  }
  
  // Ultimate fallback: first fashion theme
  return fashionThemes[0];
}

// Apply theme to document - simplified version for quick application
export function applyThemeToDocument(themeIdOrBusinessType: string, isDarkMode: boolean = false): void {
  // This is a placeholder for backward compatibility
  // The actual theme application happens via applyProductionTheme
  console.log('Applying theme:', themeIdOrBusinessType, 'darkMode:', isDarkMode);
}

// Re-export type for backward compatibility  
export type ThemeId = string;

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
