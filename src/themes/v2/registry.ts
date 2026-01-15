// Theme Registry - Central hub for all v2 themes
import { ThemeId, ThemeConfig, ThemeMeta, DesignTokens, ThemeFeatures } from './types';
import {
  healthBeautyTheme,
  clothingAccessoriesTheme,
  electronicsTechnologyTheme,
  foodBeveragesTheme,
  jewelryWatchesTheme,
  homeGardenTheme,
  toysBabyTheme,
} from './tokens';

// All available themes
export const themeRegistry: Record<ThemeId, Partial<ThemeConfig>> = {
  'health-beauty': healthBeautyTheme,
  'clothing-accessories': clothingAccessoriesTheme,
  'electronics-technology': electronicsTechnologyTheme,
  'food-beverages': foodBeveragesTheme,
  'jewelry-watches': jewelryWatchesTheme,
  'home-garden': homeGardenTheme,
  'toys-baby': toysBabyTheme,
};

// Theme metadata for UI display
export const themeMetaList: ThemeMeta[] = [
  healthBeautyTheme.meta!,
  clothingAccessoriesTheme.meta!,
  electronicsTechnologyTheme.meta!,
  foodBeveragesTheme.meta!,
  jewelryWatchesTheme.meta!,
  homeGardenTheme.meta!,
  toysBabyTheme.meta!,
];

// Get a specific theme configuration
export function getTheme(themeId: ThemeId): Partial<ThemeConfig> | undefined {
  return themeRegistry[themeId];
}

// Get theme tokens
export function getThemeTokens(themeId: ThemeId): DesignTokens | undefined {
  return themeRegistry[themeId]?.tokens;
}

// Get theme features
export function getThemeFeatures(themeId: ThemeId): ThemeFeatures | undefined {
  return themeRegistry[themeId]?.features;
}

// Get all theme IDs
export function getAllThemeIds(): ThemeId[] {
  return Object.keys(themeRegistry) as ThemeId[];
}

// Check if a theme exists
export function isValidTheme(themeId: string): themeId is ThemeId {
  return themeId in themeRegistry;
}

// Default theme
export const defaultThemeId: ThemeId = 'clothing-accessories';
