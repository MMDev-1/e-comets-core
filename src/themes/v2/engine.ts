// Theme Engine - Applies theme tokens to the DOM
import { ThemeId, DesignTokens, ColorTokens, TypographyTokens } from './types';
import { getThemeTokens, defaultThemeId, isValidTheme } from './registry';

// Convert theme tokens to CSS custom properties
function tokensToCSSVariables(tokens: DesignTokens): Record<string, string> {
  const variables: Record<string, string> = {};
  
  // Color tokens
  Object.entries(tokens.colors).forEach(([key, value]) => {
    const cssKey = key.replace(/([A-Z])/g, '-$1').toLowerCase();
    variables[`--${cssKey}`] = value;
  });
  
  // Typography tokens
  variables['--font-display'] = tokens.typography.displayFont;
  variables['--font-heading'] = tokens.typography.headingFont;
  variables['--font-body'] = tokens.typography.bodyFont;
  
  Object.entries(tokens.typography.fontSizes).forEach(([key, value]) => {
    variables[`--font-size-${key}`] = value;
  });
  
  Object.entries(tokens.typography.letterSpacing).forEach(([key, value]) => {
    variables[`--letter-spacing-${key}`] = value;
  });
  
  // Spacing tokens
  variables['--container-max-width'] = tokens.spacing.containerMaxWidth;
  variables['--container-padding'] = tokens.spacing.containerPadding;
  variables['--section-gap'] = tokens.spacing.sectionGap;
  variables['--grid-gap'] = tokens.spacing.gridGap;
  
  // Border tokens
  Object.entries(tokens.borders.radius).forEach(([key, value]) => {
    variables[`--radius-${key}`] = value;
  });
  
  // Shadow tokens
  Object.entries(tokens.shadows).forEach(([key, value]) => {
    variables[`--shadow-${key}`] = value;
  });
  
  // Animation tokens
  Object.entries(tokens.animations.duration).forEach(([key, value]) => {
    variables[`--duration-${key}`] = value;
  });
  
  Object.entries(tokens.animations.easing).forEach(([key, value]) => {
    const cssKey = key.replace(/([A-Z])/g, '-$1').toLowerCase();
    variables[`--easing-${cssKey}`] = value;
  });
  
  return variables;
}

// Apply theme to document root
export function applyTheme(themeId: ThemeId, customTokens?: Partial<DesignTokens>): void {
  const validThemeId = isValidTheme(themeId) ? themeId : defaultThemeId;
  const baseTokens = getThemeTokens(validThemeId);
  
  if (!baseTokens) {
    console.warn(`Theme "${themeId}" not found, using default`);
    return;
  }
  
  // Merge with custom tokens if provided
  const tokens: DesignTokens = customTokens 
    ? mergeTokens(baseTokens, customTokens)
    : baseTokens;
  
  const cssVariables = tokensToCSSVariables(tokens);
  const root = document.documentElement;
  
  // Apply all CSS variables
  Object.entries(cssVariables).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });
  
  // Set theme ID as data attribute for theme-specific CSS
  root.setAttribute('data-theme-v2', validThemeId);
  
  // Load Google Fonts
  loadThemeFonts(tokens.typography);
}

// Merge custom tokens with base tokens
function mergeTokens(base: DesignTokens, custom: Partial<DesignTokens>): DesignTokens {
  return {
    colors: { ...base.colors, ...(custom.colors || {}) } as ColorTokens,
    typography: { ...base.typography, ...(custom.typography || {}) } as TypographyTokens,
    spacing: { ...base.spacing, ...(custom.spacing || {}) },
    borders: { 
      radius: { ...base.borders.radius, ...(custom.borders?.radius || {}) },
      width: { ...base.borders.width, ...(custom.borders?.width || {}) },
    },
    shadows: { ...base.shadows, ...(custom.shadows || {}) },
    animations: { 
      duration: { ...base.animations.duration, ...(custom.animations?.duration || {}) },
      easing: { ...base.animations.easing, ...(custom.animations?.easing || {}) },
    },
  };
}

// Load Google Fonts for the theme
function loadThemeFonts(typography: TypographyTokens): void {
  const fonts = new Set<string>();
  
  // Extract font family names (first part before comma)
  [typography.displayFont, typography.headingFont, typography.bodyFont].forEach(fontStack => {
    const primaryFont = fontStack.split(',')[0].trim().replace(/['"]/g, '');
    // Skip system fonts
    if (!primaryFont.includes('system') && !['serif', 'sans-serif', 'monospace'].includes(primaryFont.toLowerCase())) {
      fonts.add(primaryFont);
    }
  });
  
  if (fonts.size === 0) return;
  
  // Check if font link already exists
  const existingLink = document.querySelector('link[data-theme-fonts]');
  if (existingLink) {
    existingLink.remove();
  }
  
  // Create Google Fonts link
  const fontFamilies = Array.from(fonts)
    .map(font => `family=${font.replace(/ /g, '+')}:wght@300;400;500;600;700`)
    .join('&');
  
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?${fontFamilies}&display=swap`;
  link.setAttribute('data-theme-fonts', 'true');
  document.head.appendChild(link);
}

// Remove theme from document
export function removeTheme(): void {
  const root = document.documentElement;
  root.removeAttribute('data-theme-v2');
  
  // Remove font link
  const fontLink = document.querySelector('link[data-theme-fonts]');
  if (fontLink) {
    fontLink.remove();
  }
}

// Get current applied theme
export function getCurrentTheme(): ThemeId | null {
  const themeAttr = document.documentElement.getAttribute('data-theme-v2');
  return themeAttr && isValidTheme(themeAttr) ? themeAttr : null;
}
