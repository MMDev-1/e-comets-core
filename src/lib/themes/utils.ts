// Theme Utilities
import { PageLayout, SectionConfig, SectionTypeV3 } from './types';

// Generate unique section ID
export const generateSectionId = (): string => {
  return `section-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Create a section config
export const createSection = (
  type: SectionTypeV3,
  settings: Record<string, unknown> = {},
  enabled: boolean = true
): SectionConfig => ({
  id: generateSectionId(),
  type,
  enabled,
  settings,
});

// Default homepage sections by theme
const getHomepageSections = (themeId: string): SectionConfig[] => {
  const base: SectionConfig[] = [
    createSection('top-bar', {
      announcements: ['✨ Free shipping on orders over $50'],
      autoRotate: true,
    }),
    createSection('header', {
      isSticky: true,
      showSearch: true,
      showWishlist: true,
    }),
  ];

  // Theme-specific hero and sections
  if (themeId.startsWith('fashion')) {
    return [
      ...base,
      createSection('hero-fullscreen', {
        title: 'New Season',
        subtitle: 'Spring/Summer 2025',
        description: 'Discover the latest collection',
        backgroundImage: 'https://images.unsplash.com/photo-1558171813-4c088753af8f?w=1920',
        contentAlignment: 'center',
        height: 'full',
        primaryCtaText: 'Shop Collection',
        primaryCtaLink: '/products',
      }),
      createSection('category-grid', {
        title: 'Shop by Category',
        columns: 4,
      }),
      createSection('product-featured', {
        title: "Editor's Picks",
        subtitle: 'Curated selection of the season',
        columns: 4,
        limit: 8,
      }),
      createSection('promo-banner', {
        title: 'Summer Sale',
        subtitle: 'Up to 50% off selected styles',
        ctaText: 'Shop Sale',
        ctaLink: '/sale',
      }),
      createSection('product-carousel', {
        title: 'Best Sellers',
        slidesToShow: 4,
      }),
      createSection('lookbook', {
        title: 'Style Guide',
        layout: 'grid',
      }),
      createSection('newsletter', {
        title: 'Join the Club',
        subtitle: 'Subscribe for exclusive access',
      }),
      createSection('footer', {}),
    ];
  }

  if (themeId.startsWith('electronics')) {
    return [
      ...base,
      createSection('hero-carousel', {
        slides: [
          { id: '1', title: 'Latest Tech', subtitle: 'Discover innovation', image: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=1920' },
          { id: '2', title: 'Gaming Gear', subtitle: 'Level up your setup', image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=1920' },
        ],
        autoPlay: true,
      }),
      createSection('category-carousel', {
        title: 'Shop by Category',
        itemsToShow: 6,
      }),
      createSection('flash-deals', {
        title: '⚡ Flash Deals',
        subtitle: 'Limited time offers',
      }),
      createSection('product-featured', {
        title: 'New Arrivals',
        columns: 4,
        limit: 8,
      }),
      createSection('spec-comparison', {
        title: 'Compare Products',
      }),
      createSection('trust-badges', {
        title: 'Why Shop With Us',
      }),
      createSection('newsletter', {
        title: 'Stay Updated',
        subtitle: 'Get notified about new products',
      }),
      createSection('footer', {}),
    ];
  }

  if (themeId.startsWith('beauty')) {
    return [
      ...base,
      createSection('hero-fullscreen', {
        title: 'Glow Different',
        subtitle: 'New Radiance Collection',
        backgroundImage: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1920',
        contentAlignment: 'left',
        height: 'large',
      }),
      createSection('category-carousel', {
        title: 'Shop by Category',
        style: 'circle',
      }),
      createSection('product-featured', {
        title: 'Best Sellers',
        subtitle: 'Cult favorites loved by millions',
        columns: 4,
        limit: 8,
      }),
      createSection('before-after', {
        title: 'Real Results',
      }),
      createSection('ingredient-spotlight', {
        title: 'Key Ingredients',
      }),
      createSection('testimonials', {
        title: 'Customer Love',
        layout: 'carousel',
      }),
      createSection('newsletter', {
        title: 'Join the Glow Club',
        subtitle: 'Get 15% off your first order',
      }),
      createSection('footer', {}),
    ];
  }

  // Default fallback
  return [
    ...base,
    createSection('hero-fullscreen', {
      title: 'Welcome',
      subtitle: 'Discover Our Collection',
    }),
    createSection('category-grid', { columns: 4 }),
    createSection('product-featured', { columns: 4, limit: 8 }),
    createSection('newsletter', {}),
    createSection('footer', {}),
  ];
};

// Default collection page sections
const getCollectionSections = (): SectionConfig[] => [
  createSection('header', { isSticky: true }),
  createSection('product-grid', { columns: 4, showFilters: true }),
  createSection('footer', {}),
];

// Default product page sections
const getProductSections = (): SectionConfig[] => [
  createSection('header', { isSticky: true }),
  createSection('product-carousel', { title: 'You May Also Like', slidesToShow: 4 }),
  createSection('testimonials', { title: 'Reviews', layout: 'list' }),
  createSection('footer', {}),
];

// Default cart page sections
const getCartSections = (): SectionConfig[] => [
  createSection('header', { isSticky: true }),
  createSection('product-carousel', { title: 'You Might Also Like', slidesToShow: 4 }),
  createSection('footer', {}),
];

// Default checkout page sections
const getCheckoutSections = (): SectionConfig[] => [
  createSection('header', { isSticky: false, showSearch: false }),
];

// Default account page sections
const getAccountSections = (): SectionConfig[] => [
  createSection('header', { isSticky: true }),
  createSection('footer', {}),
];

// Create default layouts for a theme
export const createDefaultLayouts = (themeId: string): {
  homepage: PageLayout;
  collection: PageLayout;
  product: PageLayout;
  cart: PageLayout;
  checkout: PageLayout;
  account: PageLayout;
} => ({
  homepage: { sections: getHomepageSections(themeId) },
  collection: { sections: getCollectionSections() },
  product: { sections: getProductSections() },
  cart: { sections: getCartSections() },
  checkout: { sections: getCheckoutSections() },
  account: { sections: getAccountSections() },
});

// Merge tokens (for custom overrides)
export const mergeTokens = <T extends Record<string, unknown>>(
  base: T,
  custom: Partial<T>
): T => {
  const result = { ...base };
  for (const key in custom) {
    if (custom[key] !== undefined) {
      if (
        typeof base[key] === 'object' &&
        base[key] !== null &&
        !Array.isArray(base[key])
      ) {
        result[key] = mergeTokens(
          base[key] as Record<string, unknown>,
          custom[key] as Record<string, unknown>
        ) as T[Extract<keyof T, string>];
      } else {
        result[key] = custom[key] as T[Extract<keyof T, string>];
      }
    }
  }
  return result;
};
