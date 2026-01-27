// Theme Identity System - Category-Specific UX Expression
// Each theme has a distinct visual language, UX patterns, and component behavior
// NO cross-theme component reuse - each category has purpose-built expression

import { ThemeId } from './types';

// Theme Category Identity - Defines the UX philosophy for each category
export interface ThemeCategoryIdentity {
  id: ThemeId;
  category: string;
  philosophy: string;
  density: 'spacious' | 'balanced' | 'compact';
  pace: 'slow' | 'moderate' | 'fast';
  visualWeight: 'light' | 'medium' | 'bold';
  
  // UX Patterns
  ux: {
    productDiscovery: 'browse' | 'search' | 'curated';
    decisionFactors: string[];
    cartBehavior: 'mini-cart' | 'full-cart' | 'instant-checkout';
    checkoutStyle: 'single-page' | 'multi-step' | 'express';
  };
  
  // Visual Expression
  visual: {
    imageStyle: 'lifestyle' | 'product' | 'hybrid';
    imageAspect: string;
    cardElevation: 'flat' | 'subtle' | 'raised';
    animationStyle: 'minimal' | 'smooth' | 'playful';
    gridDensity: number;
  };
  
  // Typography Expression
  typography: {
    titleWeight: 'light' | 'regular' | 'semibold' | 'bold';
    titleTransform: 'none' | 'uppercase' | 'capitalize';
    titleTracking: 'tight' | 'normal' | 'wide' | 'widest';
    priceEmphasis: 'subtle' | 'balanced' | 'prominent';
  };
  
  // Component Behavior
  components: {
    productCard: ProductCardIdentity;
    categoryCard: CategoryCardIdentity;
    hero: HeroIdentity;
    navigation: NavigationIdentity;
    buttons: ButtonIdentity;
  };
}

interface ProductCardIdentity {
  layout: 'stacked' | 'horizontal' | 'minimal';
  imageAspect: string;
  showBadges: boolean;
  badgeStyle: 'pill' | 'tag' | 'ribbon';
  showRating: boolean;
  showQuickView: boolean;
  showColorSwatches: boolean;
  showSizeOptions: boolean;
  showSpecHighlights: boolean;
  hoverBehavior: 'zoom' | 'swap' | 'lift' | 'none';
  pricePosition: 'below-title' | 'inline' | 'prominent';
  addToCartStyle: 'button' | 'icon' | 'hover-reveal';
}

interface CategoryCardIdentity {
  layout: 'overlay' | 'below' | 'minimal';
  imageAspect: string;
  textPosition: 'bottom' | 'center' | 'top';
  showCount: boolean;
  showDescription: boolean;
  hoverEffect: 'zoom' | 'darken' | 'reveal' | 'lift';
}

interface HeroIdentity {
  height: 'full' | 'large' | 'medium';
  textPosition: 'center' | 'left' | 'right' | 'bottom';
  overlayStyle: 'gradient' | 'solid' | 'minimal';
  animationType: 'fade' | 'slide' | 'zoom' | 'none';
  ctaStyle: 'prominent' | 'subtle' | 'minimal';
}

interface NavigationIdentity {
  style: 'minimal' | 'standard' | 'mega' | 'split';
  logoPosition: 'left' | 'center' | 'split';
  showSearch: boolean;
  searchStyle: 'icon' | 'bar' | 'overlay';
  showCategories: boolean;
  categoryStyle: 'dropdown' | 'mega-menu' | 'side-drawer';
}

interface ButtonIdentity {
  borderRadius: 'none' | 'sm' | 'md' | 'lg' | 'full';
  textStyle: 'uppercase' | 'capitalize' | 'normal';
  weight: 'light' | 'medium' | 'bold';
  padding: 'compact' | 'normal' | 'spacious';
}

// ============= THEME IDENTITIES =============

export const fashionIdentity: ThemeCategoryIdentity = {
  id: 'fashion',
  category: 'Fashion & Apparel',
  philosophy: 'Editorial, trend-focused, aspirational lifestyle',
  density: 'spacious',
  pace: 'slow',
  visualWeight: 'light',
  
  ux: {
    productDiscovery: 'browse',
    decisionFactors: ['style', 'fit', 'trend', 'brand'],
    cartBehavior: 'mini-cart',
    checkoutStyle: 'multi-step',
  },
  
  visual: {
    imageStyle: 'lifestyle',
    imageAspect: 'aspect-[3/4]',
    cardElevation: 'flat',
    animationStyle: 'smooth',
    gridDensity: 4,
  },
  
  typography: {
    titleWeight: 'regular',
    titleTransform: 'none',
    titleTracking: 'normal',
    priceEmphasis: 'subtle',
  },
  
  components: {
    productCard: {
      layout: 'stacked',
      imageAspect: 'aspect-[3/4]',
      showBadges: true,
      badgeStyle: 'tag',
      showRating: false,
      showQuickView: true,
      showColorSwatches: true,
      showSizeOptions: false,
      showSpecHighlights: false,
      hoverBehavior: 'swap',
      pricePosition: 'below-title',
      addToCartStyle: 'hover-reveal',
    },
    categoryCard: {
      layout: 'overlay',
      imageAspect: 'aspect-[3/4]',
      textPosition: 'bottom',
      showCount: false,
      showDescription: false,
      hoverEffect: 'zoom',
    },
    hero: {
      height: 'full',
      textPosition: 'center',
      overlayStyle: 'gradient',
      animationType: 'fade',
      ctaStyle: 'subtle',
    },
    navigation: {
      style: 'split',
      logoPosition: 'center',
      showSearch: true,
      searchStyle: 'icon',
      showCategories: true,
      categoryStyle: 'mega-menu',
    },
    buttons: {
      borderRadius: 'none',
      textStyle: 'uppercase',
      weight: 'medium',
      padding: 'spacious',
    },
  },
};

export const electronicsIdentity: ThemeCategoryIdentity = {
  id: 'electronics',
  category: 'Electronics & Tech',
  philosophy: 'Data-dense, spec-driven, trust-focused comparison shopping',
  density: 'compact',
  pace: 'fast',
  visualWeight: 'medium',
  
  ux: {
    productDiscovery: 'search',
    decisionFactors: ['specs', 'price', 'reviews', 'brand', 'warranty'],
    cartBehavior: 'full-cart',
    checkoutStyle: 'single-page',
  },
  
  visual: {
    imageStyle: 'product',
    imageAspect: 'aspect-[4/3]',
    cardElevation: 'raised',
    animationStyle: 'minimal',
    gridDensity: 5,
  },
  
  typography: {
    titleWeight: 'semibold',
    titleTransform: 'none',
    titleTracking: 'tight',
    priceEmphasis: 'prominent',
  },
  
  components: {
    productCard: {
      layout: 'stacked',
      imageAspect: 'aspect-[4/3]',
      showBadges: true,
      badgeStyle: 'pill',
      showRating: true,
      showQuickView: false,
      showColorSwatches: false,
      showSizeOptions: false,
      showSpecHighlights: true,
      hoverBehavior: 'lift',
      pricePosition: 'prominent',
      addToCartStyle: 'button',
    },
    categoryCard: {
      layout: 'below',
      imageAspect: 'aspect-[4/3]',
      textPosition: 'bottom',
      showCount: true,
      showDescription: true,
      hoverEffect: 'lift',
    },
    hero: {
      height: 'medium',
      textPosition: 'left',
      overlayStyle: 'solid',
      animationType: 'slide',
      ctaStyle: 'prominent',
    },
    navigation: {
      style: 'mega',
      logoPosition: 'left',
      showSearch: true,
      searchStyle: 'bar',
      showCategories: true,
      categoryStyle: 'mega-menu',
    },
    buttons: {
      borderRadius: 'md',
      textStyle: 'normal',
      weight: 'bold',
      padding: 'normal',
    },
  },
};

export const cosmeticsIdentity: ThemeCategoryIdentity = {
  id: 'cosmetics',
  category: 'Cosmetics & Beauty',
  philosophy: 'Aspirational beauty, expert-guided, personalized discovery',
  density: 'balanced',
  pace: 'moderate',
  visualWeight: 'medium',
  
  ux: {
    productDiscovery: 'curated',
    decisionFactors: ['ingredients', 'skin-type', 'reviews', 'samples'],
    cartBehavior: 'mini-cart',
    checkoutStyle: 'multi-step',
  },
  
  visual: {
    imageStyle: 'hybrid',
    imageAspect: 'aspect-square',
    cardElevation: 'subtle',
    animationStyle: 'smooth',
    gridDensity: 4,
  },
  
  typography: {
    titleWeight: 'regular',
    titleTransform: 'none',
    titleTracking: 'normal',
    priceEmphasis: 'balanced',
  },
  
  components: {
    productCard: {
      layout: 'stacked',
      imageAspect: 'aspect-square',
      showBadges: true,
      badgeStyle: 'pill',
      showRating: true,
      showQuickView: true,
      showColorSwatches: true,
      showSizeOptions: false,
      showSpecHighlights: false,
      hoverBehavior: 'zoom',
      pricePosition: 'below-title',
      addToCartStyle: 'hover-reveal',
    },
    categoryCard: {
      layout: 'overlay',
      imageAspect: 'aspect-square',
      textPosition: 'bottom',
      showCount: false,
      showDescription: false,
      hoverEffect: 'darken',
    },
    hero: {
      height: 'large',
      textPosition: 'center',
      overlayStyle: 'gradient',
      animationType: 'fade',
      ctaStyle: 'prominent',
    },
    navigation: {
      style: 'mega',
      logoPosition: 'center',
      showSearch: true,
      searchStyle: 'overlay',
      showCategories: true,
      categoryStyle: 'mega-menu',
    },
    buttons: {
      borderRadius: 'full',
      textStyle: 'normal',
      weight: 'medium',
      padding: 'normal',
    },
  },
};

export const foodIdentity: ThemeCategoryIdentity = {
  id: 'food',
  category: 'Food & Grocery',
  philosophy: 'Fast-scan, price-forward, convenience-driven bulk shopping',
  density: 'compact',
  pace: 'fast',
  visualWeight: 'bold',
  
  ux: {
    productDiscovery: 'browse',
    decisionFactors: ['price', 'nutrition', 'organic', 'delivery'],
    cartBehavior: 'full-cart',
    checkoutStyle: 'express',
  },
  
  visual: {
    imageStyle: 'product',
    imageAspect: 'aspect-square',
    cardElevation: 'subtle',
    animationStyle: 'minimal',
    gridDensity: 4,
  },
  
  typography: {
    titleWeight: 'regular',
    titleTransform: 'none',
    titleTracking: 'normal',
    priceEmphasis: 'prominent',
  },
  
  components: {
    productCard: {
      layout: 'stacked',
      imageAspect: 'aspect-square',
      showBadges: true,
      badgeStyle: 'ribbon',
      showRating: true,
      showQuickView: false,
      showColorSwatches: false,
      showSizeOptions: false,
      showSpecHighlights: true,
      hoverBehavior: 'zoom',
      pricePosition: 'prominent',
      addToCartStyle: 'button',
    },
    categoryCard: {
      layout: 'overlay',
      imageAspect: 'aspect-square',
      textPosition: 'bottom',
      showCount: true,
      showDescription: false,
      hoverEffect: 'zoom',
    },
    hero: {
      height: 'medium',
      textPosition: 'left',
      overlayStyle: 'gradient',
      animationType: 'slide',
      ctaStyle: 'prominent',
    },
    navigation: {
      style: 'standard',
      logoPosition: 'left',
      showSearch: true,
      searchStyle: 'bar',
      showCategories: true,
      categoryStyle: 'dropdown',
    },
    buttons: {
      borderRadius: 'lg',
      textStyle: 'normal',
      weight: 'bold',
      padding: 'compact',
    },
  },
};

export const healthIdentity: ThemeCategoryIdentity = {
  id: 'health',
  category: 'Health & Wellness',
  philosophy: 'Luxurious, cinematic, restrained elegance, considered purchase',
  density: 'spacious',
  pace: 'slow',
  visualWeight: 'light',
  
  ux: {
    productDiscovery: 'curated',
    decisionFactors: ['quality', 'craftsmanship', 'brand-story', 'authenticity'],
    cartBehavior: 'full-cart',
    checkoutStyle: 'multi-step',
  },
  
  visual: {
    imageStyle: 'lifestyle',
    imageAspect: 'aspect-[3/4]',
    cardElevation: 'flat',
    animationStyle: 'minimal',
    gridDensity: 3,
  },
  
  typography: {
    titleWeight: 'light',
    titleTransform: 'uppercase',
    titleTracking: 'widest',
    priceEmphasis: 'subtle',
  },
  
  components: {
    productCard: {
      layout: 'minimal',
      imageAspect: 'aspect-[3/4]',
      showBadges: false,
      badgeStyle: 'tag',
      showRating: false,
      showQuickView: false,
      showColorSwatches: false,
      showSizeOptions: false,
      showSpecHighlights: false,
      hoverBehavior: 'none',
      pricePosition: 'below-title',
      addToCartStyle: 'hover-reveal',
    },
    categoryCard: {
      layout: 'overlay',
      imageAspect: 'aspect-[3/4]',
      textPosition: 'center',
      showCount: false,
      showDescription: false,
      hoverEffect: 'darken',
    },
    hero: {
      height: 'full',
      textPosition: 'center',
      overlayStyle: 'minimal',
      animationType: 'fade',
      ctaStyle: 'minimal',
    },
    navigation: {
      style: 'minimal',
      logoPosition: 'center',
      showSearch: true,
      searchStyle: 'icon',
      showCategories: true,
      categoryStyle: 'dropdown',
    },
    buttons: {
      borderRadius: 'none',
      textStyle: 'uppercase',
      weight: 'light',
      padding: 'spacious',
    },
  },
};

export const homeIdentity: ThemeCategoryIdentity = {
  id: 'home',
  category: 'Home & Living',
  philosophy: 'Inspirational room settings, visualization-focused, considered purchase',
  density: 'balanced',
  pace: 'moderate',
  visualWeight: 'medium',
  
  ux: {
    productDiscovery: 'browse',
    decisionFactors: ['dimensions', 'material', 'style', 'reviews'],
    cartBehavior: 'full-cart',
    checkoutStyle: 'multi-step',
  },
  
  visual: {
    imageStyle: 'lifestyle',
    imageAspect: 'aspect-[4/3]',
    cardElevation: 'subtle',
    animationStyle: 'smooth',
    gridDensity: 4,
  },
  
  typography: {
    titleWeight: 'regular',
    titleTransform: 'none',
    titleTracking: 'normal',
    priceEmphasis: 'balanced',
  },
  
  components: {
    productCard: {
      layout: 'stacked',
      imageAspect: 'aspect-[4/3]',
      showBadges: true,
      badgeStyle: 'tag',
      showRating: true,
      showQuickView: true,
      showColorSwatches: true,
      showSizeOptions: false,
      showSpecHighlights: true,
      hoverBehavior: 'zoom',
      pricePosition: 'below-title',
      addToCartStyle: 'hover-reveal',
    },
    categoryCard: {
      layout: 'overlay',
      imageAspect: 'aspect-[4/3]',
      textPosition: 'bottom',
      showCount: true,
      showDescription: false,
      hoverEffect: 'zoom',
    },
    hero: {
      height: 'large',
      textPosition: 'left',
      overlayStyle: 'gradient',
      animationType: 'fade',
      ctaStyle: 'prominent',
    },
    navigation: {
      style: 'mega',
      logoPosition: 'left',
      showSearch: true,
      searchStyle: 'bar',
      showCategories: true,
      categoryStyle: 'mega-menu',
    },
    buttons: {
      borderRadius: 'md',
      textStyle: 'normal',
      weight: 'medium',
      padding: 'normal',
    },
  },
};

export const toysIdentity: ThemeCategoryIdentity = {
  id: 'toys',
  category: 'Toys & Kids',
  philosophy: 'Playful, vibrant, age-appropriate discovery, gift-focused',
  density: 'balanced',
  pace: 'fast',
  visualWeight: 'bold',
  
  ux: {
    productDiscovery: 'browse',
    decisionFactors: ['age', 'safety', 'educational', 'fun-factor'],
    cartBehavior: 'mini-cart',
    checkoutStyle: 'single-page',
  },
  
  visual: {
    imageStyle: 'product',
    imageAspect: 'aspect-square',
    cardElevation: 'raised',
    animationStyle: 'playful',
    gridDensity: 4,
  },
  
  typography: {
    titleWeight: 'bold',
    titleTransform: 'none',
    titleTracking: 'normal',
    priceEmphasis: 'prominent',
  },
  
  components: {
    productCard: {
      layout: 'stacked',
      imageAspect: 'aspect-square',
      showBadges: true,
      badgeStyle: 'pill',
      showRating: true,
      showQuickView: false,
      showColorSwatches: false,
      showSizeOptions: false,
      showSpecHighlights: true,
      hoverBehavior: 'lift',
      pricePosition: 'prominent',
      addToCartStyle: 'button',
    },
    categoryCard: {
      layout: 'overlay',
      imageAspect: 'aspect-square',
      textPosition: 'bottom',
      showCount: true,
      showDescription: false,
      hoverEffect: 'lift',
    },
    hero: {
      height: 'medium',
      textPosition: 'center',
      overlayStyle: 'gradient',
      animationType: 'slide',
      ctaStyle: 'prominent',
    },
    navigation: {
      style: 'standard',
      logoPosition: 'left',
      showSearch: true,
      searchStyle: 'bar',
      showCategories: true,
      categoryStyle: 'dropdown',
    },
    buttons: {
      borderRadius: 'full',
      textStyle: 'normal',
      weight: 'bold',
      padding: 'normal',
    },
  },
};

// Export all identities
export const themeIdentities: Record<ThemeId, ThemeCategoryIdentity> = {
  fashion: fashionIdentity,
  electronics: electronicsIdentity,
  cosmetics: cosmeticsIdentity,
  food: foodIdentity,
  health: healthIdentity,
  home: homeIdentity,
  toys: toysIdentity,
};

export function getThemeIdentity(themeId: ThemeId): ThemeCategoryIdentity {
  return themeIdentities[themeId] || fashionIdentity;
}
