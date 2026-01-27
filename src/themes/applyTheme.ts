// Apply theme styles to document
import { ThemeConfig } from './types';

const THEME_STYLE_ID = 'ecomets-theme-styles';
const THEME_FONTS_ID = 'ecomets-theme-fonts';

export function applyTheme(theme: ThemeConfig): void {
  removeTheme();
  
  // Load Google Fonts
  loadFonts(theme);
  
  // Create and inject CSS variables
  const styleEl = document.createElement('style');
  styleEl.id = THEME_STYLE_ID;
  styleEl.textContent = generateThemeCSS(theme);
  document.head.appendChild(styleEl);
}

export function removeTheme(): void {
  const existing = document.getElementById(THEME_STYLE_ID);
  if (existing) existing.remove();
  
  const fonts = document.getElementById(THEME_FONTS_ID);
  if (fonts) fonts.remove();
}

function loadFonts(theme: ThemeConfig): void {
  const fonts = new Set<string>();
  
  [theme.typography.displayFont, theme.typography.headingFont, theme.typography.bodyFont].forEach(font => {
    const fontName = font.split(',')[0].trim().replace(/['"]/g, '');
    if (fontName && !['serif', 'sans-serif', 'cursive', 'monospace'].includes(fontName.toLowerCase())) {
      fonts.add(fontName);
    }
  });
  
  if (fonts.size === 0) return;
  
  const fontFamilies = Array.from(fonts).map(f => `family=${encodeURIComponent(f)}:wght@300;400;500;600;700`).join('&');
  const link = document.createElement('link');
  link.id = THEME_FONTS_ID;
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?${fontFamilies}&display=swap`;
  document.head.appendChild(link);
}

function generateThemeCSS(theme: ThemeConfig): string {
  return `
    :root {
      --primary: ${theme.colors.primary};
      --primary-foreground: ${theme.colors.primaryForeground};
      --secondary: ${theme.colors.secondary};
      --secondary-foreground: ${theme.colors.secondaryForeground};
      --accent: ${theme.colors.accent};
      --accent-foreground: ${theme.colors.accentForeground};
      --background: ${theme.colors.background};
      --foreground: ${theme.colors.foreground};
      --card: ${theme.colors.card};
      --card-foreground: ${theme.colors.cardForeground};
      --muted: ${theme.colors.muted};
      --muted-foreground: ${theme.colors.mutedForeground};
      --border: ${theme.colors.border};
      --success: ${theme.colors.success};
      --warning: ${theme.colors.warning};
      --destructive: ${theme.colors.error};

      --radius: ${theme.layout.borderRadius};
      --container-max-width: ${theme.layout.containerMaxWidth};

      --font-display: ${theme.typography.displayFont};
      --font-heading: ${theme.typography.headingFont};
      --font-body: ${theme.typography.bodyFont};
    }

    /* Keep explicit scoping for typography, but ensure portals inherit theme colors via :root vars */
    #storefront-root {
      --primary: ${theme.colors.primary};
      --primary-foreground: ${theme.colors.primaryForeground};
      --secondary: ${theme.colors.secondary};
      --secondary-foreground: ${theme.colors.secondaryForeground};
      --accent: ${theme.colors.accent};
      --accent-foreground: ${theme.colors.accentForeground};
      --background: ${theme.colors.background};
      --foreground: ${theme.colors.foreground};
      --card: ${theme.colors.card};
      --card-foreground: ${theme.colors.cardForeground};
      --muted: ${theme.colors.muted};
      --muted-foreground: ${theme.colors.mutedForeground};
      --border: ${theme.colors.border};
      --success: ${theme.colors.success};
      --warning: ${theme.colors.warning};
      --destructive: ${theme.colors.error};
      
      --radius: ${theme.layout.borderRadius};
      --container-max-width: ${theme.layout.containerMaxWidth};
      
      --font-display: ${theme.typography.displayFont};
      --font-heading: ${theme.typography.headingFont};
      --font-body: ${theme.typography.bodyFont};
      
      font-family: var(--font-body);
    }
    
    #storefront-root h1,
    #storefront-root h2,
    #storefront-root h3,
    #storefront-root h4,
    #storefront-root h5,
    #storefront-root h6 {
      font-family: var(--font-heading);
    }
    
    #storefront-root .display-text {
      font-family: var(--font-display);
    }
  `;
}
