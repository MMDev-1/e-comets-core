// Theme Application Utilities
// Applies ProductionTheme tokens as CSS variables to the storefront

import { ProductionTheme, DesignTokens, ColorTokens, TypographyTokens, LayoutTokens } from './types';

const STOREFRONT_ROOT_SELECTOR = '#storefront-root';

/**
 * Converts HSL string to CSS custom property format
 * Input: "262 83% 58%" -> Output: "262 83% 58%"
 */
const formatHSL = (hsl: string): string => {
  // Already in correct format, just return
  return hsl.trim();
};

/**
 * Applies color tokens as CSS variables
 */
const applyColorTokens = (colors: ColorTokens, root: HTMLElement): void => {
  const colorMap: Record<string, keyof ColorTokens> = {
    '--primary': 'primary',
    '--primary-foreground': 'primaryForeground',
    '--secondary': 'secondary',
    '--secondary-foreground': 'secondaryForeground',
    '--accent': 'accent',
    '--accent-foreground': 'accentForeground',
    '--background': 'background',
    '--foreground': 'foreground',
    '--card': 'card',
    '--card-foreground': 'cardForeground',
    '--muted': 'muted',
    '--muted-foreground': 'mutedForeground',
    '--border': 'border',
    '--input': 'input',
    '--ring': 'ring',
    '--destructive': 'error',
    '--destructive-foreground': 'primaryForeground', // Use primary foreground for destructive text
  };

  Object.entries(colorMap).forEach(([cssVar, tokenKey]) => {
    const value = colors[tokenKey];
    if (value) {
      root.style.setProperty(cssVar, formatHSL(value));
    }
  });

  // Additional custom tokens
  if (colors.success) root.style.setProperty('--success', formatHSL(colors.success));
  if (colors.warning) root.style.setProperty('--warning', formatHSL(colors.warning));
  if (colors.info) root.style.setProperty('--info', formatHSL(colors.info));
  if (colors.highlight) root.style.setProperty('--highlight', formatHSL(colors.highlight));
  if (colors.subtle) root.style.setProperty('--subtle', formatHSL(colors.subtle));
};

/**
 * Applies typography tokens as CSS variables
 */
const applyTypographyTokens = (typography: TypographyTokens, root: HTMLElement): void => {
  // Font families
  if (typography.displayFont) {
    root.style.setProperty('--font-display', typography.displayFont);
  }
  if (typography.headingFont) {
    root.style.setProperty('--font-heading', typography.headingFont);
  }
  if (typography.bodyFont) {
    root.style.setProperty('--font-body', typography.bodyFont);
    root.style.setProperty('--font-sans', typography.bodyFont);
  }
  if (typography.monoFont) {
    root.style.setProperty('--font-mono', typography.monoFont);
  }

  // Letter spacing
  if (typography.letterSpacing) {
    Object.entries(typography.letterSpacing).forEach(([key, value]) => {
      root.style.setProperty(`--tracking-${key}`, value);
    });
  }
};

/**
 * Applies layout tokens as CSS variables
 */
const applyLayoutTokens = (layout: LayoutTokens, root: HTMLElement): void => {
  if (layout.containerMaxWidth) {
    root.style.setProperty('--container-max-width', layout.containerMaxWidth);
  }
  if (layout.sectionPadding) {
    root.style.setProperty('--section-padding', layout.sectionPadding);
  }
  if (layout.gridGap) {
    root.style.setProperty('--grid-gap', layout.gridGap);
  }

  // Border radius
  if (layout.borderRadius) {
    Object.entries(layout.borderRadius).forEach(([key, value]) => {
      root.style.setProperty(`--radius-${key}`, value);
    });
    // Set default radius
    if (layout.borderRadius.md) {
      root.style.setProperty('--radius', layout.borderRadius.md);
    }
  }
};

/**
 * Creates a style element with theme-scoped CSS
 */
const createThemeStyleElement = (theme: ProductionTheme): HTMLStyleElement => {
  const style = document.createElement('style');
  style.id = 'storefront-theme-tokens';
  
  const { colors, typography, layout } = theme.tokens;
  
  // Build CSS custom properties
  const cssVars = `
    ${STOREFRONT_ROOT_SELECTOR} {
      /* Colors */
      --background: ${formatHSL(colors.background)};
      --foreground: ${formatHSL(colors.foreground)};
      --card: ${formatHSL(colors.card)};
      --card-foreground: ${formatHSL(colors.cardForeground)};
      --popover: ${formatHSL(colors.card)};
      --popover-foreground: ${formatHSL(colors.cardForeground)};
      --primary: ${formatHSL(colors.primary)};
      --primary-foreground: ${formatHSL(colors.primaryForeground)};
      --secondary: ${formatHSL(colors.secondary)};
      --secondary-foreground: ${formatHSL(colors.secondaryForeground)};
      --muted: ${formatHSL(colors.muted)};
      --muted-foreground: ${formatHSL(colors.mutedForeground)};
      --accent: ${formatHSL(colors.accent)};
      --accent-foreground: ${formatHSL(colors.accentForeground)};
      --destructive: ${formatHSL(colors.error)};
      --destructive-foreground: ${formatHSL(colors.primaryForeground)};
      --border: ${formatHSL(colors.border)};
      --input: ${formatHSL(colors.input)};
      --ring: ${formatHSL(colors.ring)};
      
      /* Extended Colors */
      --success: ${formatHSL(colors.success)};
      --warning: ${formatHSL(colors.warning)};
      --info: ${formatHSL(colors.info)};
      --highlight: ${formatHSL(colors.highlight)};
      --subtle: ${formatHSL(colors.subtle)};
      
      /* Typography */
      --font-display: ${typography.displayFont};
      --font-heading: ${typography.headingFont};
      --font-body: ${typography.bodyFont};
      --font-sans: ${typography.bodyFont};
      --font-mono: ${typography.monoFont};
      --tracking-tight: ${typography.letterSpacing.tight};
      --tracking-normal: ${typography.letterSpacing.normal};
      --tracking-wide: ${typography.letterSpacing.wide};
      --tracking-wider: ${typography.letterSpacing.wider};
      
      /* Layout */
      --container-max-width: ${layout.containerMaxWidth};
      --section-padding: ${layout.sectionPadding};
      --grid-gap: ${layout.gridGap};
      --radius: ${layout.borderRadius.md};
      --radius-none: ${layout.borderRadius.none};
      --radius-sm: ${layout.borderRadius.sm};
      --radius-md: ${layout.borderRadius.md};
      --radius-lg: ${layout.borderRadius.lg};
      --radius-xl: ${layout.borderRadius.xl};
      --radius-full: ${layout.borderRadius.full};
    }
    
    /* Apply font families to elements within storefront */
    ${STOREFRONT_ROOT_SELECTOR} {
      font-family: var(--font-body);
    }
    
    ${STOREFRONT_ROOT_SELECTOR} h1,
    ${STOREFRONT_ROOT_SELECTOR} h2,
    ${STOREFRONT_ROOT_SELECTOR} h3,
    ${STOREFRONT_ROOT_SELECTOR} h4,
    ${STOREFRONT_ROOT_SELECTOR} h5,
    ${STOREFRONT_ROOT_SELECTOR} h6 {
      font-family: var(--font-heading);
    }
    
    ${STOREFRONT_ROOT_SELECTOR} .display-text {
      font-family: var(--font-display);
    }
  `;
  
  style.textContent = cssVars;
  return style;
};

/**
 * Removes any existing theme style element
 */
export const removeThemeStyles = (): void => {
  const existing = document.getElementById('storefront-theme-tokens');
  if (existing) {
    existing.remove();
  }
};

/**
 * Applies a ProductionTheme to the document
 * Creates scoped CSS variables under #storefront-root
 */
export const applyProductionTheme = (theme: ProductionTheme): void => {
  // Remove existing theme styles
  removeThemeStyles();
  
  // Create and append new style element
  const styleElement = createThemeStyleElement(theme);
  document.head.appendChild(styleElement);
  
  // Also load Google Fonts if specified
  loadThemeFonts(theme.tokens.typography);
};

/**
 * Loads Google Fonts for the theme
 */
const loadThemeFonts = (typography: TypographyTokens): void => {
  const fonts = new Set<string>();
  
  // Extract font names (remove fallbacks)
  const extractFontName = (fontStack: string): string | null => {
    const match = fontStack.match(/^['"]?([^'",]+)['"]?/);
    if (match) {
      const fontName = match[1].trim();
      // Skip system fonts
      const systemFonts = ['system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif', 'serif', 'monospace'];
      if (!systemFonts.includes(fontName)) {
        return fontName;
      }
    }
    return null;
  };
  
  [typography.displayFont, typography.headingFont, typography.bodyFont].forEach(font => {
    const fontName = extractFontName(font);
    if (fontName) {
      fonts.add(fontName);
    }
  });
  
  if (fonts.size === 0) return;
  
  // Check if fonts are already loaded
  const existingLink = document.getElementById('storefront-theme-fonts');
  if (existingLink) {
    existingLink.remove();
  }
  
  // Create Google Fonts link
  const fontFamilies = Array.from(fonts)
    .map(f => `family=${f.replace(/\s+/g, '+')}:wght@300;400;500;600;700`)
    .join('&');
  
  const link = document.createElement('link');
  link.id = 'storefront-theme-fonts';
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?${fontFamilies}&display=swap`;
  document.head.appendChild(link);
};

/**
 * Gets a theme by ID and applies it
 */
export const applyThemeById = async (themeId: string): Promise<boolean> => {
  try {
    // Dynamic import to avoid circular dependencies
    const { getThemeById } = await import('./index');
    const theme = getThemeById(themeId);
    
    if (theme) {
      applyProductionTheme(theme);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Failed to apply theme:', error);
    return false;
  }
};

export default applyProductionTheme;
