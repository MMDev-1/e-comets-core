// Industry theme definitions - Modern, distinct aesthetics for each vertical
export type ThemeId = 'cosmetics' | 'electronics' | 'fashion' | 'food' | 'home' | 'health' | 'toys';

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  emoji: string;
  description: string;
  fonts: {
    display: string;
    body: string;
  };
  colors: {
    primary: string;
    primaryForeground: string;
    accent: string;
    accentForeground: string;
    background: string;
    foreground: string;
    card: string;
    cardForeground: string;
    muted: string;
    mutedForeground: string;
    border: string;
    secondary: string;
    secondaryForeground: string;
  };
  darkColors: {
    primary: string;
    primaryForeground: string;
    accent: string;
    accentForeground: string;
    background: string;
    foreground: string;
    card: string;
    cardForeground: string;
    muted: string;
    mutedForeground: string;
    border: string;
    secondary: string;
    secondaryForeground: string;
  };
  borderRadius: string;
  heroStyle: 'gradient' | 'solid' | 'image' | 'pattern' | 'split' | 'minimal';
  buttonStyle: 'rounded' | 'pill' | 'sharp' | 'minimal';
  cardStyle: 'elevated' | 'flat' | 'outlined' | 'glass' | 'minimal';
  navStyle: 'minimal' | 'bold' | 'floating' | 'transparent' | 'centered';
  productCardStyle: 'minimal' | 'detailed' | 'hover-zoom' | 'overlay' | 'editorial';
  spacing: 'compact' | 'comfortable' | 'spacious';
  typography: 'editorial' | 'modern' | 'classic' | 'playful';
  imageRatio: '1:1' | '3:4' | '4:5' | '16:9';
  hoverEffect: 'zoom' | 'fade' | 'slide' | 'reveal' | 'none';
}

// Cosmetics - Soft Rose & Luxe Gold inspired by Charlotte Tilbury, Glossier
export const cosmeticsTheme: ThemeConfig = {
  id: 'cosmetics',
  name: 'Cosmetics & Beauty',
  emoji: '💄',
  description: 'Soft rose elegance with luxe gold accents',
  fonts: {
    display: 'Cormorant Garamond',
    body: 'Jost',
  },
  colors: {
    primary: '346 77% 50%', // Rich rose
    primaryForeground: '0 0% 100%',
    accent: '38 75% 55%', // Luxe gold
    accentForeground: '346 40% 15%',
    background: '20 30% 98%', // Warm cream
    foreground: '346 30% 15%',
    card: '0 0% 100%',
    cardForeground: '346 30% 15%',
    muted: '20 20% 94%',
    mutedForeground: '346 15% 45%',
    border: '20 20% 88%',
    secondary: '346 40% 95%',
    secondaryForeground: '346 60% 35%',
  },
  darkColors: {
    primary: '346 70% 60%',
    primaryForeground: '346 40% 10%',
    accent: '38 70% 60%',
    accentForeground: '0 0% 100%',
    background: '346 30% 6%',
    foreground: '20 20% 95%',
    card: '346 25% 10%',
    cardForeground: '20 20% 95%',
    muted: '346 20% 15%',
    mutedForeground: '346 15% 55%',
    border: '346 20% 18%',
    secondary: '346 25% 12%',
    secondaryForeground: '346 60% 75%',
  },
  borderRadius: '0.75rem',
  heroStyle: 'gradient',
  buttonStyle: 'pill',
  cardStyle: 'elevated',
  navStyle: 'centered',
  productCardStyle: 'editorial',
  spacing: 'spacious',
  typography: 'editorial',
  imageRatio: '3:4',
  hoverEffect: 'fade',
};

// Electronics - Midnight Blue & Electric Cyan inspired by Apple, Samsung
export const electronicsTheme: ThemeConfig = {
  id: 'electronics',
  name: 'Electronics & Tech',
  emoji: '🔌',
  description: 'Premium tech with electric blue accents',
  fonts: {
    display: 'Inter',
    body: 'Inter',
  },
  colors: {
    primary: '217 91% 50%', // Electric blue
    primaryForeground: '0 0% 100%',
    accent: '199 89% 48%', // Cyan
    accentForeground: '0 0% 100%',
    background: '220 14% 98%',
    foreground: '220 30% 10%',
    card: '0 0% 100%',
    cardForeground: '220 30% 10%',
    muted: '220 15% 94%',
    mutedForeground: '220 15% 42%',
    border: '220 15% 88%',
    secondary: '217 50% 96%',
    secondaryForeground: '217 80% 40%',
  },
  darkColors: {
    primary: '217 91% 60%',
    primaryForeground: '220 50% 8%',
    accent: '199 89% 55%',
    accentForeground: '220 50% 8%',
    background: '220 30% 5%',
    foreground: '220 15% 95%',
    card: '220 30% 8%',
    cardForeground: '220 15% 95%',
    muted: '220 25% 12%',
    mutedForeground: '220 15% 55%',
    border: '220 25% 15%',
    secondary: '220 30% 10%',
    secondaryForeground: '217 80% 70%',
  },
  borderRadius: '0.75rem',
  heroStyle: 'minimal',
  buttonStyle: 'rounded',
  cardStyle: 'glass',
  navStyle: 'minimal',
  productCardStyle: 'minimal',
  spacing: 'comfortable',
  typography: 'modern',
  imageRatio: '1:1',
  hoverEffect: 'zoom',
};

// Fashion - Deep Burgundy & Warm Sand inspired by The Row, COS
export const fashionTheme: ThemeConfig = {
  id: 'fashion',
  name: 'Fashion & Apparel',
  emoji: '👗',
  description: 'Editorial luxury with refined tones',
  fonts: {
    display: 'Playfair Display',
    body: 'Karla',
  },
  colors: {
    primary: '345 50% 30%', // Deep burgundy
    primaryForeground: '0 0% 100%',
    accent: '32 40% 55%', // Warm sand
    accentForeground: '345 40% 15%',
    background: '40 30% 98%',
    foreground: '345 25% 12%',
    card: '0 0% 100%',
    cardForeground: '345 25% 12%',
    muted: '40 20% 94%',
    mutedForeground: '345 15% 40%',
    border: '40 18% 88%',
    secondary: '40 30% 95%',
    secondaryForeground: '345 40% 25%',
  },
  darkColors: {
    primary: '345 45% 55%',
    primaryForeground: '0 0% 100%',
    accent: '32 35% 50%',
    accentForeground: '0 0% 100%',
    background: '345 20% 5%',
    foreground: '40 20% 94%',
    card: '345 18% 8%',
    cardForeground: '40 20% 94%',
    muted: '345 15% 12%',
    mutedForeground: '40 15% 55%',
    border: '345 15% 15%',
    secondary: '345 18% 10%',
    secondaryForeground: '345 40% 70%',
  },
  borderRadius: '0.125rem',
  heroStyle: 'split',
  buttonStyle: 'sharp',
  cardStyle: 'minimal',
  navStyle: 'centered',
  productCardStyle: 'editorial',
  spacing: 'spacious',
  typography: 'editorial',
  imageRatio: '3:4',
  hoverEffect: 'reveal',
};

// Food & Grocery - Fresh Green & Warm Orange inspired by Whole Foods, Eataly
export const foodTheme: ThemeConfig = {
  id: 'food',
  name: 'Food & Grocery',
  emoji: '🥗',
  description: 'Fresh and appetizing organic feel',
  fonts: {
    display: 'DM Serif Display',
    body: 'DM Sans',
  },
  colors: {
    primary: '142 55% 40%', // Fresh green
    primaryForeground: '0 0% 100%',
    accent: '24 85% 55%', // Warm orange
    accentForeground: '0 0% 100%',
    background: '75 30% 97%', // Soft cream
    foreground: '142 30% 12%',
    card: '0 0% 100%',
    cardForeground: '142 30% 12%',
    muted: '75 20% 93%',
    mutedForeground: '142 15% 40%',
    border: '75 20% 86%',
    secondary: '142 40% 94%',
    secondaryForeground: '142 50% 30%',
  },
  darkColors: {
    primary: '142 50% 50%',
    primaryForeground: '142 40% 8%',
    accent: '24 80% 58%',
    accentForeground: '142 40% 8%',
    background: '142 25% 6%',
    foreground: '75 25% 94%',
    card: '142 20% 9%',
    cardForeground: '75 25% 94%',
    muted: '142 18% 13%',
    mutedForeground: '75 18% 55%',
    border: '142 18% 16%',
    secondary: '142 20% 11%',
    secondaryForeground: '142 50% 65%',
  },
  borderRadius: '0.5rem',
  heroStyle: 'image',
  buttonStyle: 'rounded',
  cardStyle: 'outlined',
  navStyle: 'minimal',
  productCardStyle: 'detailed',
  spacing: 'comfortable',
  typography: 'classic',
  imageRatio: '1:1',
  hoverEffect: 'zoom',
};

// Home & Garden - Forest Sage & Natural Wood inspired by HAY, Muuto
export const homeTheme: ThemeConfig = {
  id: 'home',
  name: 'Home & Garden',
  emoji: '🏠',
  description: 'Nordic simplicity with natural tones',
  fonts: {
    display: 'Libre Baskerville',
    body: 'Outfit',
  },
  colors: {
    primary: '160 35% 35%', // Forest sage
    primaryForeground: '0 0% 100%',
    accent: '35 50% 50%', // Natural wood
    accentForeground: '0 0% 100%',
    background: '48 30% 97%', // Warm white
    foreground: '160 25% 12%',
    card: '0 0% 100%',
    cardForeground: '160 25% 12%',
    muted: '48 20% 93%',
    mutedForeground: '160 15% 42%',
    border: '48 20% 87%',
    secondary: '160 30% 94%',
    secondaryForeground: '160 35% 28%',
  },
  darkColors: {
    primary: '160 30% 48%',
    primaryForeground: '0 0% 100%',
    accent: '35 45% 52%',
    accentForeground: '0 0% 100%',
    background: '160 22% 5%',
    foreground: '48 20% 94%',
    card: '160 18% 8%',
    cardForeground: '48 20% 94%',
    muted: '160 15% 12%',
    mutedForeground: '48 15% 55%',
    border: '160 15% 15%',
    secondary: '160 18% 10%',
    secondaryForeground: '160 30% 65%',
  },
  borderRadius: '0.25rem',
  heroStyle: 'split',
  buttonStyle: 'sharp',
  cardStyle: 'outlined',
  navStyle: 'transparent',
  productCardStyle: 'hover-zoom',
  spacing: 'spacious',
  typography: 'modern',
  imageRatio: '4:5',
  hoverEffect: 'zoom',
};

// Health & Wellness - Serene Teal & Soft Lavender inspired by Ritual, Headspace
export const healthTheme: ThemeConfig = {
  id: 'health',
  name: 'Health & Wellness',
  emoji: '💊',
  description: 'Calming wellness with serene colors',
  fonts: {
    display: 'Fraunces',
    body: 'Nunito Sans',
  },
  colors: {
    primary: '174 60% 40%', // Serene teal
    primaryForeground: '0 0% 100%',
    accent: '265 50% 60%', // Soft lavender
    accentForeground: '0 0% 100%',
    background: '174 25% 98%',
    foreground: '174 30% 12%',
    card: '0 0% 100%',
    cardForeground: '174 30% 12%',
    muted: '174 18% 94%',
    mutedForeground: '174 15% 42%',
    border: '174 18% 88%',
    secondary: '174 35% 94%',
    secondaryForeground: '174 50% 32%',
  },
  darkColors: {
    primary: '174 55% 48%',
    primaryForeground: '174 40% 8%',
    accent: '265 45% 62%',
    accentForeground: '0 0% 100%',
    background: '174 25% 5%',
    foreground: '174 15% 94%',
    card: '174 20% 8%',
    cardForeground: '174 15% 94%',
    muted: '174 18% 12%',
    mutedForeground: '174 12% 55%',
    border: '174 18% 15%',
    secondary: '174 20% 10%',
    secondaryForeground: '174 50% 65%',
  },
  borderRadius: '1rem',
  heroStyle: 'gradient',
  buttonStyle: 'pill',
  cardStyle: 'elevated',
  navStyle: 'floating',
  productCardStyle: 'detailed',
  spacing: 'spacious',
  typography: 'modern',
  imageRatio: '1:1',
  hoverEffect: 'fade',
};

// Toys & Kids - Playful Purple & Sunshine Yellow inspired by LEGO, Fabelab
export const toysTheme: ThemeConfig = {
  id: 'toys',
  name: 'Toys & Games',
  emoji: '🧸',
  description: 'Playful and joyful with bold colors',
  fonts: {
    display: 'Poppins',
    body: 'Poppins',
  },
  colors: {
    primary: '263 70% 55%', // Playful purple
    primaryForeground: '0 0% 100%',
    accent: '48 95% 55%', // Sunshine yellow
    accentForeground: '263 50% 20%',
    background: '263 30% 98%',
    foreground: '263 30% 15%',
    card: '0 0% 100%',
    cardForeground: '263 30% 15%',
    muted: '263 20% 94%',
    mutedForeground: '263 15% 42%',
    border: '263 18% 88%',
    secondary: '48 80% 95%',
    secondaryForeground: '263 60% 40%',
  },
  darkColors: {
    primary: '263 65% 62%',
    primaryForeground: '0 0% 100%',
    accent: '48 90% 58%',
    accentForeground: '263 50% 15%',
    background: '263 30% 6%',
    foreground: '48 30% 94%',
    card: '263 25% 9%',
    cardForeground: '48 30% 94%',
    muted: '263 20% 13%',
    mutedForeground: '48 22% 55%',
    border: '263 20% 16%',
    secondary: '263 22% 11%',
    secondaryForeground: '48 90% 65%',
  },
  borderRadius: '1rem',
  heroStyle: 'pattern',
  buttonStyle: 'rounded',
  cardStyle: 'elevated',
  navStyle: 'bold',
  productCardStyle: 'hover-zoom',
  spacing: 'comfortable',
  typography: 'playful',
  imageRatio: '1:1',
  hoverEffect: 'zoom',
};

export const themes: Record<ThemeId, ThemeConfig> = {
  cosmetics: cosmeticsTheme,
  electronics: electronicsTheme,
  fashion: fashionTheme,
  food: foodTheme,
  home: homeTheme,
  health: healthTheme,
  toys: toysTheme,
};

export function getThemeConfig(themeId: ThemeId): ThemeConfig {
  return themes[themeId] || themes.fashion;
}

export function applyThemeToDocument(themeId: ThemeId, isDark: boolean = false, containerId = 'storefront-root') {
  const theme = getThemeConfig(themeId);
  const colors = isDark ? theme.darkColors : theme.colors;
  const container = document.getElementById(containerId);
  
  // Load Google Fonts (these are global, but fonts don't affect admin if not used)
  const existingFontLink = document.querySelector('link[data-storefront-fonts]');
  const displayFont = theme.fonts.display.replace(/ /g, '+');
  const bodyFont = theme.fonts.body.replace(/ /g, '+');
  const fontsUrl = `https://fonts.googleapis.com/css2?family=${displayFont}:wght@300;400;500;600;700&family=${bodyFont}:wght@300;400;500;600;700&display=swap`;
  
  if (existingFontLink && existingFontLink.getAttribute('href') !== fontsUrl) {
    existingFontLink.remove();
  }
  
  if (!document.querySelector(`link[href="${fontsUrl}"]`)) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = fontsUrl;
    link.setAttribute('data-storefront-fonts', 'true');
    document.head.appendChild(link);
  }
  
  // Apply styles to container if found
  if (container) {
    container.style.setProperty('--primary', colors.primary);
    container.style.setProperty('--primary-foreground', colors.primaryForeground);
    container.style.setProperty('--accent', colors.accent);
    container.style.setProperty('--accent-foreground', colors.accentForeground);
    container.style.setProperty('--background', colors.background);
    container.style.setProperty('--foreground', colors.foreground);
    container.style.setProperty('--card', colors.card);
    container.style.setProperty('--card-foreground', colors.cardForeground);
    container.style.setProperty('--muted', colors.muted);
    container.style.setProperty('--muted-foreground', colors.mutedForeground);
    container.style.setProperty('--border', colors.border);
    container.style.setProperty('--secondary', colors.secondary);
    container.style.setProperty('--secondary-foreground', colors.secondaryForeground);
    container.style.setProperty('--input', colors.border);
    container.style.setProperty('--ring', colors.primary);
    container.style.setProperty('--popover', colors.card);
    container.style.setProperty('--popover-foreground', colors.cardForeground);
    container.style.setProperty('--radius', theme.borderRadius);
    container.style.setProperty('--font-display', `"${theme.fonts.display}", serif`);
    container.style.setProperty('--font-body', `"${theme.fonts.body}", sans-serif`);
    container.style.fontFamily = `"${theme.fonts.body}", sans-serif`;
    container.style.backgroundColor = `hsl(${colors.background})`;
    container.style.color = `hsl(${colors.foreground})`;
    
    // Set data attributes on container
    container.setAttribute('data-theme', themeId);
    container.setAttribute('data-button-style', theme.buttonStyle);
    container.setAttribute('data-card-style', theme.cardStyle);
    container.setAttribute('data-nav-style', theme.navStyle);
    container.setAttribute('data-product-style', theme.productCardStyle);
    container.setAttribute('data-spacing', theme.spacing);
    container.setAttribute('data-typography', theme.typography);
  } else {
    // Fallback: inject scoped CSS for .storefront-themed class
    let styleEl = document.getElementById('storefront-theme-styles') as HTMLStyleElement;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'storefront-theme-styles';
      document.head.appendChild(styleEl);
    }

    styleEl.textContent = `
.storefront-themed {
  --primary: ${colors.primary};
  --primary-foreground: ${colors.primaryForeground};
  --accent: ${colors.accent};
  --accent-foreground: ${colors.accentForeground};
  --background: ${colors.background};
  --foreground: ${colors.foreground};
  --card: ${colors.card};
  --card-foreground: ${colors.cardForeground};
  --muted: ${colors.muted};
  --muted-foreground: ${colors.mutedForeground};
  --border: ${colors.border};
  --secondary: ${colors.secondary};
  --secondary-foreground: ${colors.secondaryForeground};
  --radius: ${theme.borderRadius};
  --font-display: "${theme.fonts.display}", serif;
  --font-body: "${theme.fonts.body}", sans-serif;
  font-family: "${theme.fonts.body}", sans-serif;
  background-color: hsl(${colors.background});
  color: hsl(${colors.foreground});
}
.storefront-themed h1,
.storefront-themed h2,
.storefront-themed h3,
.storefront-themed h4,
.storefront-themed h5,
.storefront-themed h6 {
  font-family: "${theme.fonts.display}", serif;
}
`;
  }
}
