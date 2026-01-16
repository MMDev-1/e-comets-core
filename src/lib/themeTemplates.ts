// Theme Storefront Templates - Pre-configured page layouts for each business category
// Each template includes optimized sections for their specific industry

import { V2SectionType, V2SectionConfig, createV2Section, v2SectionRegistry } from '@/components/storefront/v2/registry';

// Business theme types
export type BusinessTheme = 
  | 'fashion'
  | 'electronics'
  | 'food'
  | 'health-beauty'
  | 'toys-baby'
  | 'jewelry'
  | 'home-garden';

// Page types available for customization
export type PageType = 'homepage' | 'collection' | 'product' | 'cart' | 'checkout' | 'account';

// Theme metadata
export interface ThemeMetadata {
  id: BusinessTheme;
  name: string;
  description: string;
  icon: string;
  primaryColor: string;
  accentColor: string;
  fontFamily: string;
  previewImage?: string;
  features: string[];
}

// Page template with pre-configured sections
export interface PageTemplate {
  pageType: PageType;
  sections: V2SectionConfig[];
}

// Complete theme storefront configuration
export interface ThemeStorefrontConfig {
  theme: BusinessTheme;
  metadata: ThemeMetadata;
  pages: Record<PageType, PageTemplate>;
  industrySections: V2SectionType[];
}

// Theme metadata definitions
export const themeMetadata: Record<BusinessTheme, ThemeMetadata> = {
  fashion: {
    id: 'fashion',
    name: 'Fashion & Accessories',
    description: 'Modern, editorial design for clothing and accessories stores',
    icon: '👗',
    primaryColor: '0 0% 9%',
    accentColor: '0 0% 45%',
    fontFamily: 'Playfair Display, serif',
    features: ['Lookbook Gallery', 'Size Guide', 'Style Gallery', 'Outfit Builder'],
  },
  electronics: {
    id: 'electronics',
    name: 'Electronics & Technology',
    description: 'Clean, tech-focused design with spec comparisons',
    icon: '📱',
    primaryColor: '221 83% 53%',
    accentColor: '210 40% 96%',
    fontFamily: 'Inter, sans-serif',
    features: ['Spec Comparison', 'Feature Highlights', 'Bundle Builder', 'Tech Specs'],
  },
  food: {
    id: 'food',
    name: 'Food & Beverages',
    description: 'Appetizing design with recipe integration',
    icon: '🍕',
    primaryColor: '24 95% 53%',
    accentColor: '34 100% 50%',
    fontFamily: 'Merriweather, serif',
    features: ['Recipe Cards', 'Nutrition Info', 'Meal Planner', 'Ingredient Lists'],
  },
  'health-beauty': {
    id: 'health-beauty',
    name: 'Health & Beauty',
    description: 'Elegant, clean design for cosmetics and wellness',
    icon: '💄',
    primaryColor: '340 65% 47%',
    accentColor: '330 100% 96%',
    fontFamily: 'Cormorant Garamond, serif',
    features: ['Before/After Gallery', 'Ingredient Spotlight', 'Beauty Quiz', 'Skincare Routine'],
  },
  'toys-baby': {
    id: 'toys-baby',
    name: 'Toys & Baby',
    description: 'Playful, family-friendly design with age filtering',
    icon: '🧸',
    primaryColor: '262 83% 58%',
    accentColor: '47 100% 50%',
    fontFamily: 'Nunito, sans-serif',
    features: ['Age Filter', 'Safety Badges', 'Gift Finder', 'Educational Value'],
  },
  jewelry: {
    id: 'jewelry',
    name: 'Jewelry & Watches',
    description: 'Luxurious design with high-end product showcases',
    icon: '💎',
    primaryColor: '43 74% 49%',
    accentColor: '0 0% 98%',
    fontFamily: 'Didot, serif',
    features: ['360° View', 'Ring Sizer', 'Gemstone Guide', 'Certification Display'],
  },
  'home-garden': {
    id: 'home-garden',
    name: 'Home & Garden',
    description: 'Warm, inviting design with room visualization',
    icon: '🏡',
    primaryColor: '142 71% 45%',
    accentColor: '142 76% 96%',
    fontFamily: 'Libre Baskerville, serif',
    features: ['Room Visualizer', 'Dimension Guide', 'Material Showcase', 'Assembly Info'],
  },
};

// Helper to create section with custom settings
function createCustomSection(
  type: V2SectionType,
  customSettings: Record<string, unknown> = {}
): V2SectionConfig {
  const base = createV2Section(type);
  return {
    ...base,
    settings: { ...base.settings, ...customSettings },
  };
}

// Fashion Theme Template
const fashionHomepage: V2SectionConfig[] = [
  createCustomSection('v2-top-bar', {
    announcements: [
      { id: '1', text: 'Free shipping on orders over $100' },
      { id: '2', text: 'New Season Collection Now Available' },
    ],
  }),
  createCustomSection('v2-header', { storeName: 'Fashion Store', isTransparent: true }),
  createCustomSection('v2-hero-carousel', {
    slides: [
      { id: '1', title: 'Spring Collection', subtitle: 'Discover the latest trends', image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1920', cta: { text: 'Shop Now', href: '/products' } },
      { id: '2', title: 'New Arrivals', subtitle: 'Fresh styles just dropped', image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1920', cta: { text: 'Explore', href: '/new' } },
    ],
    height: 'full',
  }),
  createCustomSection('v2-category-carousel', { title: 'Shop by Category' }),
  createCustomSection('v2-featured-collection', { title: 'Trending Now', subtitle: 'This Week\'s Favorites' }),
  createCustomSection('v2-promo-banner', {
    title: 'Summer Sale',
    subtitle: 'Up to 50% off selected items',
    backgroundColor: 'primary',
  }),
  createCustomSection('v2-product-carousel', { title: 'Best Sellers' }),
  createCustomSection('v2-image-gallery', { title: 'Style Gallery', layout: 'masonry' }),
  createCustomSection('v2-testimonials', { title: 'What Our Customers Say' }),
  createCustomSection('v2-newsletter', { title: 'Join Our Community' }),
  createCustomSection('v2-trust-badges'),
  createCustomSection('v2-footer'),
];

// Electronics Theme Template
const electronicsHomepage: V2SectionConfig[] = [
  createCustomSection('v2-top-bar', {
    announcements: [
      { id: '1', text: '🔥 Flash Sale: Up to 40% off tech essentials' },
      { id: '2', text: 'Free 2-day shipping on all electronics' },
    ],
  }),
  createCustomSection('v2-header', { storeName: 'TechShop' }),
  createCustomSection('v2-hero-fullscreen', {
    title: 'The Future is Here',
    subtitle: 'Discover cutting-edge technology',
    backgroundType: 'image',
    backgroundImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1920',
    backgroundOverlay: 'dark',
    primaryCta: { text: 'Shop Now', href: '/products' },
  }),
  createCustomSection('v2-category-grid', { title: 'Shop by Category', columns: 4 }),
  createCustomSection('v2-flash-deals', { title: 'Today\'s Deals', subtitle: 'Limited time offers' }),
  createCustomSection('v2-product-grid', { title: 'Featured Products', columns: 4 }),
  createCustomSection('v2-promo-banner', {
    title: 'Compare & Save',
    subtitle: 'Find the perfect device with our comparison tools',
    layout: 'split',
  }),
  createCustomSection('v2-product-carousel', { title: 'New Arrivals' }),
  createCustomSection('v2-trust-badges', {
    badges: [
      { id: '1', icon: 'Shield', title: '2-Year Warranty', description: 'On all products' },
      { id: '2', icon: 'Truck', title: 'Fast Shipping', description: 'Free 2-day delivery' },
      { id: '3', icon: 'RotateCcw', title: 'Easy Returns', description: '30-day return policy' },
      { id: '4', icon: 'Headphones', title: '24/7 Support', description: 'Tech experts ready to help' },
    ],
  }),
  createCustomSection('v2-newsletter'),
  createCustomSection('v2-footer'),
];

// Food Theme Template
const foodHomepage: V2SectionConfig[] = [
  createCustomSection('v2-top-bar', {
    announcements: [
      { id: '1', text: '🥗 Fresh ingredients delivered daily' },
      { id: '2', text: 'Free delivery on orders over $50' },
    ],
  }),
  createCustomSection('v2-header', { storeName: 'Fresh Market' }),
  createCustomSection('v2-hero-split', {
    title: 'Farm Fresh to Your Door',
    subtitle: 'Quality ingredients for every meal',
    image: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=800',
    features: ['Organic produce', 'Same-day delivery', 'Chef-curated selections'],
    primaryCta: { text: 'Shop Now', href: '/products' },
  }),
  createCustomSection('v2-category-carousel', { title: 'Shop by Category' }),
  createCustomSection('v2-flash-deals', { title: 'Today\'s Specials', subtitle: 'Fresh deals updated daily' }),
  createCustomSection('v2-product-grid', { title: 'Popular Products', columns: 4 }),
  createCustomSection('v2-promo-banner', {
    title: 'Recipe Inspiration',
    subtitle: 'Get cooking ideas with our curated recipes',
    backgroundColor: 'muted',
  }),
  createCustomSection('v2-product-carousel', { title: 'New This Week' }),
  createCustomSection('v2-testimonials', { title: 'Customer Favorites' }),
  createCustomSection('v2-newsletter', {
    title: 'Get Recipe Ideas',
    subtitle: 'Weekly recipes and exclusive deals',
  }),
  createCustomSection('v2-trust-badges'),
  createCustomSection('v2-footer'),
];

// Health & Beauty Theme Template
const healthBeautyHomepage: V2SectionConfig[] = [
  createCustomSection('v2-top-bar', {
    announcements: [
      { id: '1', text: '✨ Free sample with every order' },
      { id: '2', text: 'Clean beauty, conscious choices' },
    ],
  }),
  createCustomSection('v2-header', { storeName: 'Glow Beauty', isTransparent: true }),
  createCustomSection('v2-hero-carousel', {
    slides: [
      { id: '1', title: 'Radiant Skin Awaits', subtitle: 'Discover our bestselling serums', image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1920', cta: { text: 'Shop Skincare', href: '/skincare' } },
      { id: '2', title: 'Natural Beauty', subtitle: 'Clean ingredients, real results', image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=1920', cta: { text: 'Explore', href: '/products' } },
    ],
    height: 'large',
  }),
  createCustomSection('v2-category-grid', { title: 'Shop by Concern', columns: 4 }),
  createCustomSection('v2-featured-collection', { title: 'Bestsellers', subtitle: 'Customer favorites' }),
  createCustomSection('v2-promo-banner', {
    title: 'See Real Results',
    subtitle: 'Before & after transformations from our community',
    layout: 'centered',
  }),
  createCustomSection('v2-product-carousel', { title: 'New Arrivals' }),
  createCustomSection('v2-testimonials', {
    title: 'Real Reviews',
    subtitle: 'From our glowing community',
  }),
  createCustomSection('v2-trust-badges', {
    badges: [
      { id: '1', icon: 'Leaf', title: 'Clean Beauty', description: 'No harmful chemicals' },
      { id: '2', icon: 'Heart', title: 'Cruelty Free', description: 'Never tested on animals' },
      { id: '3', icon: 'Award', title: 'Dermatologist Tested', description: 'Safe for sensitive skin' },
      { id: '4', icon: 'Recycle', title: 'Sustainable', description: 'Eco-friendly packaging' },
    ],
  }),
  createCustomSection('v2-newsletter', {
    title: 'Beauty Tips & Offers',
    subtitle: 'Join for exclusive deals and skincare advice',
  }),
  createCustomSection('v2-footer'),
];

// Toys & Baby Theme Template
const toysBabyHomepage: V2SectionConfig[] = [
  createCustomSection('v2-top-bar', {
    announcements: [
      { id: '1', text: '🎁 Free gift wrapping available' },
      { id: '2', text: 'Safety-tested toys for happy kids' },
    ],
  }),
  createCustomSection('v2-header', { storeName: 'ToyBox' }),
  createCustomSection('v2-hero-fullscreen', {
    title: 'Spark Their Imagination',
    subtitle: 'Educational toys for every age',
    backgroundType: 'image',
    backgroundImage: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=1920',
    backgroundOverlay: 'light',
    primaryCta: { text: 'Shop by Age', href: '/age-guide' },
    secondaryCta: { text: 'Gift Finder', href: '/gift-finder' },
  }),
  createCustomSection('v2-category-carousel', { title: 'Shop by Age' }),
  createCustomSection('v2-featured-collection', { title: 'Top Picks', subtitle: 'Parent-approved favorites' }),
  createCustomSection('v2-product-grid', { title: 'New Arrivals', columns: 4 }),
  createCustomSection('v2-promo-banner', {
    title: 'Birthday Party Ready',
    subtitle: 'Find the perfect gift for any age',
    backgroundColor: 'primary',
  }),
  createCustomSection('v2-product-carousel', { title: 'Educational Toys' }),
  createCustomSection('v2-trust-badges', {
    badges: [
      { id: '1', icon: 'ShieldCheck', title: 'Safety Tested', description: 'Meets all safety standards' },
      { id: '2', icon: 'Award', title: 'Age Appropriate', description: 'Curated by age group' },
      { id: '3', icon: 'Gift', title: 'Free Gift Wrap', description: 'Ready to give' },
      { id: '4', icon: 'RotateCcw', title: 'Easy Returns', description: '60-day return policy' },
    ],
  }),
  createCustomSection('v2-testimonials', { title: 'Happy Families' }),
  createCustomSection('v2-newsletter', {
    title: 'Parenting Tips & Deals',
    subtitle: 'Age-appropriate recommendations',
  }),
  createCustomSection('v2-footer'),
];

// Jewelry Theme Template
const jewelryHomepage: V2SectionConfig[] = [
  createCustomSection('v2-top-bar', {
    announcements: [
      { id: '1', text: '✨ Complimentary engraving on all pieces' },
      { id: '2', text: 'Lifetime warranty included' },
    ],
  }),
  createCustomSection('v2-header', { storeName: 'Luxe Jewels', isTransparent: true }),
  createCustomSection('v2-hero-carousel', {
    slides: [
      { id: '1', title: 'Timeless Elegance', subtitle: 'Handcrafted fine jewelry', image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1920', contentAlignment: 'center', cta: { text: 'Explore Collection', href: '/collections' } },
      { id: '2', title: 'Engagement Rings', subtitle: 'Begin your forever', image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=1920', cta: { text: 'Shop Rings', href: '/rings' } },
    ],
    height: 'full',
    overlayOpacity: 0.3,
  }),
  createCustomSection('v2-category-grid', { title: 'Shop by Category', columns: 4 }),
  createCustomSection('v2-featured-collection', { title: 'Signature Collection', subtitle: 'Our most coveted pieces' }),
  createCustomSection('v2-image-gallery', { title: 'Craftsmanship', layout: 'featured' }),
  createCustomSection('v2-product-carousel', { title: 'New Arrivals' }),
  createCustomSection('v2-promo-banner', {
    title: 'Find Your Perfect Fit',
    subtitle: 'Try our ring sizer for accurate measurements',
    layout: 'split',
  }),
  createCustomSection('v2-testimonials', {
    title: 'Love Stories',
    subtitle: 'Moments made unforgettable',
  }),
  createCustomSection('v2-trust-badges', {
    badges: [
      { id: '1', icon: 'Award', title: 'GIA Certified', description: 'Authenticated diamonds' },
      { id: '2', icon: 'Shield', title: 'Lifetime Warranty', description: 'Free repairs forever' },
      { id: '3', icon: 'Package', title: 'Luxury Packaging', description: 'Gift-ready presentation' },
      { id: '4', icon: 'Lock', title: 'Secure Shipping', description: 'Insured delivery' },
    ],
  }),
  createCustomSection('v2-newsletter', {
    title: 'Exclusive Previews',
    subtitle: 'Be first to see new collections',
  }),
  createCustomSection('v2-footer'),
];

// Home & Garden Theme Template
const homeGardenHomepage: V2SectionConfig[] = [
  createCustomSection('v2-top-bar', {
    announcements: [
      { id: '1', text: '🏡 Free design consultation available' },
      { id: '2', text: 'White glove delivery on furniture' },
    ],
  }),
  createCustomSection('v2-header', { storeName: 'Home Haven' }),
  createCustomSection('v2-hero-split', {
    title: 'Design Your Dream Space',
    subtitle: 'Curated furniture and decor for every room',
    image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=800',
    features: ['Free design consultation', 'White glove delivery', '3D room planning'],
    primaryCta: { text: 'Shop Now', href: '/products' },
    imagePosition: 'right',
  }),
  createCustomSection('v2-category-grid', { title: 'Shop by Room', columns: 4 }),
  createCustomSection('v2-featured-collection', { title: 'Editor\'s Picks', subtitle: 'Curated by our design team' }),
  createCustomSection('v2-promo-banner', {
    title: 'Room Visualizer',
    subtitle: 'See how products look in your space',
    layout: 'centered',
  }),
  createCustomSection('v2-product-grid', { title: 'Trending Now', columns: 4 }),
  createCustomSection('v2-image-gallery', { title: 'Inspiration Gallery', layout: 'masonry' }),
  createCustomSection('v2-product-carousel', { title: 'New Arrivals' }),
  createCustomSection('v2-testimonials', { title: 'Happy Homes' }),
  createCustomSection('v2-trust-badges', {
    badges: [
      { id: '1', icon: 'Truck', title: 'White Glove Delivery', description: 'Professional setup' },
      { id: '2', icon: 'Shield', title: '5-Year Warranty', description: 'Quality guaranteed' },
      { id: '3', icon: 'Ruler', title: 'Free Design Service', description: 'Expert consultation' },
      { id: '4', icon: 'RotateCcw', title: 'Easy Returns', description: '30-day policy' },
    ],
  }),
  createCustomSection('v2-newsletter', {
    title: 'Design Inspiration',
    subtitle: 'Get tips and exclusive offers',
  }),
  createCustomSection('v2-footer'),
];

// Collection page templates (shared structure, theme-specific styling)
function createCollectionPage(theme: BusinessTheme): V2SectionConfig[] {
  return [
    createCustomSection('v2-header', { storeName: themeMetadata[theme].name }),
    createCustomSection('v2-breadcrumbs'),
    createCustomSection('v2-promo-banner', {
      title: 'Collection',
      layout: 'minimal',
    }),
    createCustomSection('v2-product-grid', { columns: 4 }),
    createCustomSection('v2-footer'),
  ];
}

// Product page templates
function createProductPage(theme: BusinessTheme): V2SectionConfig[] {
  return [
    createCustomSection('v2-header', { storeName: themeMetadata[theme].name }),
    createCustomSection('v2-breadcrumbs'),
    createCustomSection('v2-product-carousel', { title: 'You May Also Like' }),
    createCustomSection('v2-testimonials', { title: 'Reviews' }),
    createCustomSection('v2-footer'),
  ];
}

// Cart page templates
function createCartPage(theme: BusinessTheme): V2SectionConfig[] {
  return [
    createCustomSection('v2-header', { storeName: themeMetadata[theme].name }),
    createCustomSection('v2-trust-badges'),
    createCustomSection('v2-footer'),
  ];
}

// Checkout page templates
function createCheckoutPage(theme: BusinessTheme): V2SectionConfig[] {
  return [
    createCustomSection('v2-header', { storeName: themeMetadata[theme].name, showSearch: false, showWishlist: false }),
    createCustomSection('v2-footer'),
  ];
}

// Account page templates
function createAccountPage(theme: BusinessTheme): V2SectionConfig[] {
  return [
    createCustomSection('v2-header', { storeName: themeMetadata[theme].name }),
    createCustomSection('v2-breadcrumbs'),
    createCustomSection('v2-footer'),
  ];
}

// Theme homepage mapping
const themeHomepages: Record<BusinessTheme, V2SectionConfig[]> = {
  fashion: fashionHomepage,
  electronics: electronicsHomepage,
  food: foodHomepage,
  'health-beauty': healthBeautyHomepage,
  'toys-baby': toysBabyHomepage,
  jewelry: jewelryHomepage,
  'home-garden': homeGardenHomepage,
};

// Industry-specific sections for each theme
export const themeIndustrySections: Record<BusinessTheme, V2SectionType[]> = {
  fashion: ['v2-image-gallery', 'v2-hero-carousel', 'v2-promo-banner'],
  electronics: ['v2-product-grid', 'v2-flash-deals', 'v2-trust-badges'],
  food: ['v2-flash-deals', 'v2-product-carousel', 'v2-hero-split'],
  'health-beauty': ['v2-testimonials', 'v2-hero-carousel', 'v2-trust-badges'],
  'toys-baby': ['v2-category-carousel', 'v2-featured-collection', 'v2-trust-badges'],
  jewelry: ['v2-image-gallery', 'v2-hero-carousel', 'v2-testimonials'],
  'home-garden': ['v2-image-gallery', 'v2-hero-split', 'v2-product-grid'],
};

// Get complete theme storefront configuration
export function getThemeStorefront(theme: BusinessTheme): ThemeStorefrontConfig {
  const metadata = themeMetadata[theme];
  
  return {
    theme,
    metadata,
    pages: {
      homepage: { pageType: 'homepage', sections: themeHomepages[theme] },
      collection: { pageType: 'collection', sections: createCollectionPage(theme) },
      product: { pageType: 'product', sections: createProductPage(theme) },
      cart: { pageType: 'cart', sections: createCartPage(theme) },
      checkout: { pageType: 'checkout', sections: createCheckoutPage(theme) },
      account: { pageType: 'account', sections: createAccountPage(theme) },
    },
    industrySections: themeIndustrySections[theme],
  };
}

// Get all available themes
export function getAllThemes(): ThemeMetadata[] {
  return Object.values(themeMetadata);
}

// Get theme by ID
export function getThemeById(id: BusinessTheme): ThemeMetadata | undefined {
  return themeMetadata[id];
}

// Apply theme to page sections
export function applyThemeToPage(theme: BusinessTheme, pageType: PageType): V2SectionConfig[] {
  const storefront = getThemeStorefront(theme);
  return storefront.pages[pageType]?.sections || [];
}

// Export theme CSS variables
export function getThemeCSSVariables(theme: BusinessTheme): Record<string, string> {
  const meta = themeMetadata[theme];
  return {
    '--theme-primary': meta.primaryColor,
    '--theme-accent': meta.accentColor,
    '--theme-font-family': meta.fontFamily,
  };
}
