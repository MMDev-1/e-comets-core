// Theme Name Mapping - Unifies database enum with display names
// Database stores: cosmetics, electronics, fashion, food, home, health, toys
// Display system uses the same but with human-readable names

import { ThemeId } from './types';

export type StoreTheme = ThemeId;

// Map from legacy/alternate names to canonical theme IDs
const THEME_ALIAS_MAP: Record<string, ThemeId> = {
  // Canonical names (database enum)
  cosmetics: 'cosmetics',
  electronics: 'electronics',
  fashion: 'fashion',
  food: 'food',
  home: 'home',
  health: 'health',
  toys: 'toys',
  // Alternate names that might appear in code
  beauty: 'cosmetics',
  jewelry: 'health', // Note: jewelry maps to health for now (both luxury/wellness focus)
  kids: 'toys',
};

// Theme display configuration
export interface ThemeDisplayConfig {
  id: ThemeId;
  name: string;
  description: string;
  emoji: string;
  color: string;
  inspiration: string[];
}

export const THEME_DISPLAY_CONFIG: Record<ThemeId, ThemeDisplayConfig> = {
  cosmetics: {
    id: 'cosmetics',
    name: 'Cosmetics & Beauty',
    description: 'Clean, engaging beauty commerce inspired by Sephora',
    emoji: '💄',
    color: 'bg-pink-500',
    inspiration: ['sephora.com', 'ulta.com', 'sweetcare.com'],
  },
  electronics: {
    id: 'electronics',
    name: 'Electronics & Tech',
    description: 'Professional tech retail with advanced filtering inspired by Amazon',
    emoji: '📱',
    color: 'bg-blue-600',
    inspiration: ['amazon.com', 'bhphotovideo.com', 'newegg.com'],
  },
  fashion: {
    id: 'fashion',
    name: 'Fashion & Apparel',
    description: 'Modern, trend-driven fashion experience inspired by Zara and ASOS',
    emoji: '👗',
    color: 'bg-purple-500',
    inspiration: ['zara.com', 'asos.com', 'nike.com', 'mytheresa.com'],
  },
  food: {
    id: 'food',
    name: 'Food & Grocery',
    description: 'Organic, personalized food experience inspired by Thrive Market',
    emoji: '🥗',
    color: 'bg-green-500',
    inspiration: ['thrivemarket.com', 'wildandthemoon.com'],
  },
  home: {
    id: 'home',
    name: 'Home & Living',
    description: 'Large-scale home e-commerce inspired by Wayfair',
    emoji: '🏠',
    color: 'bg-amber-500',
    inspiration: ['wayfair.com', 'etsy.com', 'cb2.com'],
  },
  health: {
    id: 'health',
    name: 'Health & Wellness',
    description: 'Elegant wellness and lifestyle experience',
    emoji: '💪',
    color: 'bg-teal-500',
    inspiration: ['tiffany.com', 'swarovski.com', 'mvmt.com'],
  },
  toys: {
    id: 'toys',
    name: 'Toys & Kids',
    description: 'Playful, vibrant shopping experience inspired by Primary',
    emoji: '🧸',
    color: 'bg-orange-500',
    inspiration: ['primary.com', 'mumzworld.com', 'rocketsofawesome.com'],
  },
};

// Get all theme IDs
export const ALL_THEME_IDS: ThemeId[] = ['cosmetics', 'electronics', 'fashion', 'food', 'home', 'health', 'toys'];

/**
 * Normalize any theme string to a valid ThemeId
 * Handles legacy names like 'beauty' -> 'cosmetics', 'kids' -> 'toys'
 */
export function normalizeThemeId(theme?: string | null): ThemeId {
  if (!theme) return 'fashion';
  const normalized = THEME_ALIAS_MAP[theme.toLowerCase()];
  return normalized || 'fashion';
}

/**
 * Get the display configuration for a theme
 */
export function getThemeDisplayConfig(theme?: string | null): ThemeDisplayConfig {
  const themeId = normalizeThemeId(theme);
  return THEME_DISPLAY_CONFIG[themeId];
}

/**
 * Check if a string is a valid theme ID
 */
export function isValidThemeId(theme: string): theme is ThemeId {
  return ALL_THEME_IDS.includes(theme as ThemeId);
}
