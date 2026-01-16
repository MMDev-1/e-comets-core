// Theme Storefronts - Category-specific section templates and page configurations
// Each theme has pre-built, fully functional sections aligned with their category

import { BusinessTheme } from './themeBuilder';

// Extended section types for category-specific functionality
export type CategorySectionType =
  // Layout sections (all themes)
  | 'header'
  | 'footer'
  | 'announcement-bar'
  | 'breadcrumbs'
  // Hero sections (all themes)
  | 'hero-fullscreen'
  | 'hero-carousel'
  | 'hero-split'
  | 'hero-video'
  // Product sections (all themes)
  | 'product-grid'
  | 'product-carousel'
  | 'featured-products'
  | 'flash-deals'
  | 'new-arrivals'
  | 'best-sellers'
  // Category sections (all themes)
  | 'category-grid'
  | 'category-carousel'
  | 'mega-menu'
  // Content sections (all themes)
  | 'text-block'
  | 'image-gallery'
  | 'video-embed'
  | 'testimonials'
  | 'newsletter'
  | 'trust-badges'
  | 'promo-banner'
  | 'countdown-timer'
  | 'instagram-feed'
  | 'custom-html'
  // Fashion-specific
  | 'lookbook-grid'
  | 'outfit-builder'
  | 'size-guide'
  | 'style-gallery'
  | 'collection-showcase'
  // Electronics-specific
  | 'spec-comparison-table'
  | 'feature-highlights'
  | 'tech-specs-list'
  | 'compatibility-checker'
  | 'bundle-builder'
  // Food-specific
  | 'menu-section'
  | 'recipe-cards'
  | 'nutrition-info'
  | 'ingredient-list'
  | 'meal-planner'
  // Health & Beauty-specific
  | 'before-after-gallery'
  | 'ingredient-spotlight'
  | 'skincare-routine'
  | 'beauty-quiz'
  // Toys & Baby-specific
  | 'age-filter'
  | 'safety-badges'
  | 'gift-finder'
  | 'educational-value'
  // Jewelry-specific
  | 'ring-sizer'
  | 'gemstone-guide'
  | 'luxury-showcase'
  | 'craftsmanship-story'
  // Home & Garden-specific
  | 'room-inspiration'
  | 'dimension-guide'
  | 'material-showcase'
  | 'assembly-info';

// Section definition interface
export interface CategorySectionDefinition {
  type: CategorySectionType;
  name: string;
  description: string;
  icon: string;
  category: 'layout' | 'hero' | 'products' | 'categories' | 'content' | 'promo' | 'industry';
  themes: BusinessTheme[] | 'all'; // Which themes this section is available for
  defaultSettings: Record<string, unknown>;
  settingsSchema: SectionSettingField[];
}

export interface SectionSettingField {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'select' | 'toggle' | 'color' | 'image' | 'range' | 'date';
  defaultValue: unknown;
  options?: { label: string; value: string }[];
  min?: number;
  max?: number;
}

// Page section configuration
export interface PageSectionConfig {
  id: string;
  type: CategorySectionType;
  enabled: boolean;
  order: number;
  settings: Record<string, unknown>;
}

// Page template configuration
export interface PageTemplateConfig {
  id: string;
  name: string;
  slug: string;
  type: 'homepage' | 'product' | 'collection' | 'cart' | 'checkout' | 'account';
  sections: PageSectionConfig[];
}

// Complete theme storefront configuration
export interface ThemeStorefrontConfig {
  themeId: BusinessTheme;
  pages: {
    homepage: PageTemplateConfig;
    product: PageTemplateConfig;
    collection: PageTemplateConfig;
    cart: PageTemplateConfig;
    checkout: PageTemplateConfig;
    account: PageTemplateConfig;
  };
  globalSettings: {
    colors: Record<string, string>;
    typography: Record<string, string>;
    features: Record<string, boolean>;
  };
}

// ============ SECTION REGISTRY ============

export const categorySectionRegistry: Record<CategorySectionType, CategorySectionDefinition> = {
  // ===== LAYOUT SECTIONS (All Themes) =====
  'header': {
    type: 'header',
    name: 'Header',
    description: 'Navigation header with logo, menu, search, and cart',
    icon: '🧭',
    category: 'layout',
    themes: 'all',
    defaultSettings: {
      isSticky: true,
      showSearch: true,
      showWishlist: true,
      showAccount: true,
      showCart: true,
      menuStyle: 'horizontal',
    },
    settingsSchema: [
      { key: 'logo', label: 'Logo URL', type: 'image', defaultValue: '' },
      { key: 'isSticky', label: 'Sticky Header', type: 'toggle', defaultValue: true },
      { key: 'showSearch', label: 'Show Search', type: 'toggle', defaultValue: true },
      { key: 'showWishlist', label: 'Show Wishlist', type: 'toggle', defaultValue: true },
      { key: 'menuStyle', label: 'Menu Style', type: 'select', defaultValue: 'horizontal', options: [
        { label: 'Horizontal', value: 'horizontal' },
        { label: 'Mega Menu', value: 'mega' },
        { label: 'Drawer', value: 'drawer' },
      ]},
    ],
  },
  'footer': {
    type: 'footer',
    name: 'Footer',
    description: 'Site footer with links, contact info, and social media',
    icon: '📋',
    category: 'layout',
    themes: 'all',
    defaultSettings: {
      style: 'mega',
      showNewsletter: true,
      showSocial: true,
      showPaymentIcons: true,
    },
    settingsSchema: [
      { key: 'style', label: 'Footer Style', type: 'select', defaultValue: 'mega', options: [
        { label: 'Minimal', value: 'minimal' },
        { label: 'Standard', value: 'standard' },
        { label: 'Mega', value: 'mega' },
      ]},
      { key: 'showNewsletter', label: 'Show Newsletter', type: 'toggle', defaultValue: true },
      { key: 'showSocial', label: 'Show Social Links', type: 'toggle', defaultValue: true },
    ],
  },
  'announcement-bar': {
    type: 'announcement-bar',
    name: 'Announcement Bar',
    description: 'Top bar with rotating announcements',
    icon: '📢',
    category: 'layout',
    themes: 'all',
    defaultSettings: {
      text: '🎉 Free shipping on orders over $50!',
      autoRotate: true,
      backgroundColor: 'primary',
    },
    settingsSchema: [
      { key: 'text', label: 'Announcement Text', type: 'text', defaultValue: '' },
      { key: 'autoRotate', label: 'Auto Rotate', type: 'toggle', defaultValue: true },
      { key: 'backgroundColor', label: 'Background', type: 'select', defaultValue: 'primary', options: [
        { label: 'Primary', value: 'primary' },
        { label: 'Secondary', value: 'secondary' },
        { label: 'Dark', value: 'dark' },
      ]},
    ],
  },
  'breadcrumbs': {
    type: 'breadcrumbs',
    name: 'Breadcrumbs',
    description: 'Navigation breadcrumbs for page hierarchy',
    icon: '🔗',
    category: 'layout',
    themes: 'all',
    defaultSettings: { showHome: true },
    settingsSchema: [
      { key: 'showHome', label: 'Show Home Link', type: 'toggle', defaultValue: true },
    ],
  },

  // ===== HERO SECTIONS (All Themes) =====
  'hero-fullscreen': {
    type: 'hero-fullscreen',
    name: 'Fullscreen Hero',
    description: 'Full-height hero with video/image background',
    icon: '🖼️',
    category: 'hero',
    themes: 'all',
    defaultSettings: {
      title: 'Welcome to Our Store',
      subtitle: 'Discover Amazing Products',
      backgroundType: 'image',
      contentAlignment: 'center',
      height: 'full',
      overlay: 'dark',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Welcome' },
      { key: 'subtitle', label: 'Subtitle', type: 'text', defaultValue: '' },
      { key: 'backgroundImage', label: 'Background Image', type: 'image', defaultValue: '' },
      { key: 'height', label: 'Height', type: 'select', defaultValue: 'full', options: [
        { label: 'Medium', value: 'medium' },
        { label: 'Large', value: 'large' },
        { label: 'Fullscreen', value: 'full' },
      ]},
      { key: 'overlay', label: 'Overlay', type: 'select', defaultValue: 'dark', options: [
        { label: 'None', value: 'none' },
        { label: 'Light', value: 'light' },
        { label: 'Dark', value: 'dark' },
      ]},
      { key: 'ctaText', label: 'Button Text', type: 'text', defaultValue: 'Shop Now' },
      { key: 'ctaLink', label: 'Button Link', type: 'text', defaultValue: '/products' },
    ],
  },
  'hero-carousel': {
    type: 'hero-carousel',
    name: 'Hero Carousel',
    description: 'Multi-slide hero with autoplay',
    icon: '🎠',
    category: 'hero',
    themes: 'all',
    defaultSettings: {
      autoPlay: true,
      interval: 5000,
      showArrows: true,
      showDots: true,
    },
    settingsSchema: [
      { key: 'autoPlay', label: 'Auto Play', type: 'toggle', defaultValue: true },
      { key: 'interval', label: 'Interval (ms)', type: 'number', defaultValue: 5000, min: 2000, max: 10000 },
      { key: 'showArrows', label: 'Show Arrows', type: 'toggle', defaultValue: true },
      { key: 'showDots', label: 'Show Dots', type: 'toggle', defaultValue: true },
    ],
  },
  'hero-split': {
    type: 'hero-split',
    name: 'Split Hero',
    description: '50/50 layout with image and content',
    icon: '🔲',
    category: 'hero',
    themes: 'all',
    defaultSettings: {
      title: 'New Collection',
      imagePosition: 'right',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'New Collection' },
      { key: 'description', label: 'Description', type: 'textarea', defaultValue: '' },
      { key: 'image', label: 'Image', type: 'image', defaultValue: '' },
      { key: 'imagePosition', label: 'Image Position', type: 'select', defaultValue: 'right', options: [
        { label: 'Left', value: 'left' },
        { label: 'Right', value: 'right' },
      ]},
    ],
  },
  'hero-video': {
    type: 'hero-video',
    name: 'Video Hero',
    description: 'Hero section with video background',
    icon: '🎬',
    category: 'hero',
    themes: 'all',
    defaultSettings: {
      videoUrl: '',
      autoPlay: true,
      muted: true,
      loop: true,
    },
    settingsSchema: [
      { key: 'videoUrl', label: 'Video URL', type: 'text', defaultValue: '' },
      { key: 'autoPlay', label: 'Auto Play', type: 'toggle', defaultValue: true },
      { key: 'muted', label: 'Muted', type: 'toggle', defaultValue: true },
      { key: 'title', label: 'Overlay Title', type: 'text', defaultValue: '' },
    ],
  },

  // ===== PRODUCT SECTIONS (All Themes) =====
  'product-grid': {
    type: 'product-grid',
    name: 'Product Grid',
    description: 'Responsive product grid with filters',
    icon: '🛍️',
    category: 'products',
    themes: 'all',
    defaultSettings: {
      title: 'All Products',
      columns: 4,
      limit: 12,
      showFilters: true,
      showSort: true,
    },
    settingsSchema: [
      { key: 'title', label: 'Section Title', type: 'text', defaultValue: 'Products' },
      { key: 'columns', label: 'Columns', type: 'select', defaultValue: '4', options: [
        { label: '2', value: '2' }, { label: '3', value: '3' }, { label: '4', value: '4' }, { label: '5', value: '5' },
      ]},
      { key: 'limit', label: 'Products per Page', type: 'number', defaultValue: 12, min: 4, max: 48 },
      { key: 'showFilters', label: 'Show Filters', type: 'toggle', defaultValue: true },
    ],
  },
  'product-carousel': {
    type: 'product-carousel',
    name: 'Product Carousel',
    description: 'Horizontal product slider',
    icon: '🎯',
    category: 'products',
    themes: 'all',
    defaultSettings: {
      title: 'You May Also Like',
      slidesToShow: 4,
      showArrows: true,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'You May Also Like' },
      { key: 'slidesToShow', label: 'Slides Visible', type: 'number', defaultValue: 4, min: 2, max: 6 },
      { key: 'showArrows', label: 'Show Arrows', type: 'toggle', defaultValue: true },
    ],
  },
  'featured-products': {
    type: 'featured-products',
    name: 'Featured Products',
    description: 'Curated product showcase',
    icon: '⭐',
    category: 'products',
    themes: 'all',
    defaultSettings: {
      title: 'Featured Products',
      subtitle: 'Our best picks for you',
      limit: 8,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Featured Products' },
      { key: 'subtitle', label: 'Subtitle', type: 'text', defaultValue: '' },
      { key: 'limit', label: 'Number of Products', type: 'number', defaultValue: 8, min: 4, max: 16 },
    ],
  },
  'flash-deals': {
    type: 'flash-deals',
    name: 'Flash Deals',
    description: 'Limited time offers with countdown',
    icon: '⚡',
    category: 'products',
    themes: 'all',
    defaultSettings: {
      title: 'Flash Deals',
      showCountdown: true,
      endsAt: '',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Flash Deals' },
      { key: 'showCountdown', label: 'Show Countdown', type: 'toggle', defaultValue: true },
      { key: 'endsAt', label: 'Ends At', type: 'date', defaultValue: '' },
    ],
  },
  'new-arrivals': {
    type: 'new-arrivals',
    name: 'New Arrivals',
    description: 'Latest products added to store',
    icon: '🆕',
    category: 'products',
    themes: 'all',
    defaultSettings: {
      title: 'New Arrivals',
      limit: 8,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'New Arrivals' },
      { key: 'limit', label: 'Number of Products', type: 'number', defaultValue: 8, min: 4, max: 16 },
    ],
  },
  'best-sellers': {
    type: 'best-sellers',
    name: 'Best Sellers',
    description: 'Top selling products',
    icon: '🏆',
    category: 'products',
    themes: 'all',
    defaultSettings: {
      title: 'Best Sellers',
      limit: 8,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Best Sellers' },
      { key: 'limit', label: 'Number of Products', type: 'number', defaultValue: 8, min: 4, max: 16 },
    ],
  },

  // ===== CATEGORY SECTIONS (All Themes) =====
  'category-grid': {
    type: 'category-grid',
    name: 'Category Grid',
    description: 'Grid of category cards with images',
    icon: '📁',
    category: 'categories',
    themes: 'all',
    defaultSettings: {
      title: 'Shop by Category',
      columns: 4,
      layout: 'square',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Shop by Category' },
      { key: 'columns', label: 'Columns', type: 'number', defaultValue: 4, min: 2, max: 6 },
      { key: 'layout', label: 'Card Layout', type: 'select', defaultValue: 'square', options: [
        { label: 'Square', value: 'square' },
        { label: 'Portrait', value: 'portrait' },
        { label: 'Landscape', value: 'landscape' },
      ]},
    ],
  },
  'category-carousel': {
    type: 'category-carousel',
    name: 'Category Carousel',
    description: 'Horizontal scrolling categories',
    icon: '🔄',
    category: 'categories',
    themes: 'all',
    defaultSettings: {
      title: 'Browse Categories',
      style: 'card',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Browse Categories' },
      { key: 'style', label: 'Style', type: 'select', defaultValue: 'card', options: [
        { label: 'Cards', value: 'card' },
        { label: 'Circles', value: 'circle' },
        { label: 'Pills', value: 'pill' },
      ]},
    ],
  },
  'mega-menu': {
    type: 'mega-menu',
    name: 'Mega Menu',
    description: 'Full-width navigation dropdown',
    icon: '🗂️',
    category: 'categories',
    themes: 'all',
    defaultSettings: {
      showImages: true,
      columns: 4,
    },
    settingsSchema: [
      { key: 'showImages', label: 'Show Category Images', type: 'toggle', defaultValue: true },
      { key: 'columns', label: 'Columns', type: 'number', defaultValue: 4, min: 2, max: 6 },
    ],
  },

  // ===== CONTENT SECTIONS (All Themes) =====
  'text-block': {
    type: 'text-block',
    name: 'Text Block',
    description: 'Rich text content section',
    icon: '📝',
    category: 'content',
    themes: 'all',
    defaultSettings: {
      heading: 'Our Story',
      content: '',
      alignment: 'center',
    },
    settingsSchema: [
      { key: 'heading', label: 'Heading', type: 'text', defaultValue: '' },
      { key: 'content', label: 'Content', type: 'textarea', defaultValue: '' },
      { key: 'alignment', label: 'Alignment', type: 'select', defaultValue: 'center', options: [
        { label: 'Left', value: 'left' },
        { label: 'Center', value: 'center' },
        { label: 'Right', value: 'right' },
      ]},
    ],
  },
  'image-gallery': {
    type: 'image-gallery',
    name: 'Image Gallery',
    description: 'Photo gallery with lightbox',
    icon: '🖼️',
    category: 'content',
    themes: 'all',
    defaultSettings: {
      title: 'Gallery',
      layout: 'grid',
      columns: 3,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Gallery' },
      { key: 'layout', label: 'Layout', type: 'select', defaultValue: 'grid', options: [
        { label: 'Grid', value: 'grid' },
        { label: 'Masonry', value: 'masonry' },
      ]},
      { key: 'columns', label: 'Columns', type: 'number', defaultValue: 3, min: 2, max: 5 },
    ],
  },
  'video-embed': {
    type: 'video-embed',
    name: 'Video Embed',
    description: 'Embed YouTube or Vimeo video',
    icon: '🎬',
    category: 'content',
    themes: 'all',
    defaultSettings: {
      title: '',
      videoUrl: '',
      aspectRatio: '16:9',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: '' },
      { key: 'videoUrl', label: 'Video URL', type: 'text', defaultValue: '' },
      { key: 'aspectRatio', label: 'Aspect Ratio', type: 'select', defaultValue: '16:9', options: [
        { label: '16:9', value: '16:9' },
        { label: '4:3', value: '4:3' },
        { label: '1:1', value: '1:1' },
      ]},
    ],
  },
  'testimonials': {
    type: 'testimonials',
    name: 'Testimonials',
    description: 'Customer reviews and quotes',
    icon: '💬',
    category: 'content',
    themes: 'all',
    defaultSettings: {
      title: 'What Our Customers Say',
      layout: 'carousel',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Testimonials' },
      { key: 'layout', label: 'Layout', type: 'select', defaultValue: 'carousel', options: [
        { label: 'Carousel', value: 'carousel' },
        { label: 'Grid', value: 'grid' },
      ]},
    ],
  },
  'newsletter': {
    type: 'newsletter',
    name: 'Newsletter',
    description: 'Email signup form',
    icon: '📧',
    category: 'content',
    themes: 'all',
    defaultSettings: {
      title: 'Subscribe to Our Newsletter',
      subtitle: 'Get updates on new arrivals and exclusive offers',
      buttonText: 'Subscribe',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Subscribe' },
      { key: 'subtitle', label: 'Subtitle', type: 'text', defaultValue: '' },
      { key: 'buttonText', label: 'Button Text', type: 'text', defaultValue: 'Subscribe' },
    ],
  },
  'trust-badges': {
    type: 'trust-badges',
    name: 'Trust Badges',
    description: 'Security and guarantee badges',
    icon: '🛡️',
    category: 'content',
    themes: 'all',
    defaultSettings: {
      badges: ['free-shipping', 'secure-checkout', 'money-back', 'support'],
    },
    settingsSchema: [
      { key: 'layout', label: 'Layout', type: 'select', defaultValue: 'horizontal', options: [
        { label: 'Horizontal', value: 'horizontal' },
        { label: 'Grid', value: 'grid' },
      ]},
    ],
  },
  'promo-banner': {
    type: 'promo-banner',
    name: 'Promo Banner',
    description: 'Promotional banner with CTA',
    icon: '📢',
    category: 'promo',
    themes: 'all',
    defaultSettings: {
      title: 'Special Offer',
      subtitle: 'Limited time only',
      ctaText: 'Shop Now',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: '' },
      { key: 'subtitle', label: 'Subtitle', type: 'text', defaultValue: '' },
      { key: 'backgroundImage', label: 'Background Image', type: 'image', defaultValue: '' },
      { key: 'ctaText', label: 'Button Text', type: 'text', defaultValue: 'Shop Now' },
      { key: 'ctaLink', label: 'Button Link', type: 'text', defaultValue: '' },
    ],
  },
  'countdown-timer': {
    type: 'countdown-timer',
    name: 'Countdown Timer',
    description: 'Sale countdown timer',
    icon: '⏰',
    category: 'promo',
    themes: 'all',
    defaultSettings: {
      title: 'Sale Ends In',
      endsAt: '',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Sale Ends In' },
      { key: 'endsAt', label: 'End Date', type: 'date', defaultValue: '' },
    ],
  },
  'instagram-feed': {
    type: 'instagram-feed',
    name: 'Instagram Feed',
    description: 'Social media photo grid',
    icon: '📸',
    category: 'content',
    themes: 'all',
    defaultSettings: {
      title: 'Follow Us on Instagram',
      columns: 6,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: '' },
      { key: 'username', label: 'Instagram Username', type: 'text', defaultValue: '' },
      { key: 'columns', label: 'Columns', type: 'number', defaultValue: 6, min: 4, max: 8 },
    ],
  },
  'custom-html': {
    type: 'custom-html',
    name: 'Custom HTML',
    description: 'Custom code block',
    icon: '💻',
    category: 'content',
    themes: 'all',
    defaultSettings: {
      html: '',
    },
    settingsSchema: [
      { key: 'html', label: 'HTML Code', type: 'textarea', defaultValue: '' },
    ],
  },

  // ===== FASHION-SPECIFIC SECTIONS =====
  'lookbook-grid': {
    type: 'lookbook-grid',
    name: 'Lookbook Grid',
    description: 'Editorial style outfit gallery',
    icon: '👔',
    category: 'industry',
    themes: ['clothing-accessories'],
    defaultSettings: {
      title: 'Lookbook',
      subtitle: 'Get Inspired',
      layout: 'masonry',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Lookbook' },
      { key: 'subtitle', label: 'Subtitle', type: 'text', defaultValue: '' },
      { key: 'layout', label: 'Layout', type: 'select', defaultValue: 'masonry', options: [
        { label: 'Masonry', value: 'masonry' },
        { label: 'Grid', value: 'grid' },
        { label: 'Editorial', value: 'editorial' },
      ]},
    ],
  },
  'outfit-builder': {
    type: 'outfit-builder',
    name: 'Outfit Builder',
    description: 'Mix and match outfit creator',
    icon: '👗',
    category: 'industry',
    themes: ['clothing-accessories'],
    defaultSettings: {
      title: 'Build Your Outfit',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Build Your Outfit' },
    ],
  },
  'size-guide': {
    type: 'size-guide',
    name: 'Size Guide',
    description: 'Interactive size chart',
    icon: '📏',
    category: 'industry',
    themes: ['clothing-accessories'],
    defaultSettings: {
      title: 'Size Guide',
      showConverter: true,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Size Guide' },
      { key: 'showConverter', label: 'Show Size Converter', type: 'toggle', defaultValue: true },
    ],
  },
  'style-gallery': {
    type: 'style-gallery',
    name: 'Style Gallery',
    description: 'Customer style photos with shop-the-look',
    icon: '📷',
    category: 'industry',
    themes: ['clothing-accessories'],
    defaultSettings: {
      title: 'Shop the Look',
      showTags: true,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Shop the Look' },
      { key: 'showTags', label: 'Show Product Tags', type: 'toggle', defaultValue: true },
    ],
  },
  'collection-showcase': {
    type: 'collection-showcase',
    name: 'Collection Showcase',
    description: 'Seasonal collection highlight',
    icon: '🎨',
    category: 'industry',
    themes: ['clothing-accessories'],
    defaultSettings: {
      title: 'New Season',
      layout: 'split',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'New Season' },
      { key: 'image', label: 'Collection Image', type: 'image', defaultValue: '' },
    ],
  },

  // ===== ELECTRONICS-SPECIFIC SECTIONS =====
  'spec-comparison-table': {
    type: 'spec-comparison-table',
    name: 'Spec Comparison',
    description: 'Side-by-side product comparison table',
    icon: '📊',
    category: 'industry',
    themes: ['electronics-technology'],
    defaultSettings: {
      title: 'Compare Products',
      maxProducts: 4,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Compare' },
      { key: 'maxProducts', label: 'Max Products', type: 'number', defaultValue: 4, min: 2, max: 6 },
    ],
  },
  'feature-highlights': {
    type: 'feature-highlights',
    name: 'Feature Highlights',
    description: 'Key features with icons and descriptions',
    icon: '✨',
    category: 'industry',
    themes: ['electronics-technology'],
    defaultSettings: {
      title: 'Key Features',
      layout: 'grid',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Key Features' },
      { key: 'layout', label: 'Layout', type: 'select', defaultValue: 'grid', options: [
        { label: 'Grid', value: 'grid' },
        { label: 'List', value: 'list' },
        { label: 'Cards', value: 'cards' },
      ]},
    ],
  },
  'tech-specs-list': {
    type: 'tech-specs-list',
    name: 'Tech Specs',
    description: 'Detailed technical specifications',
    icon: '📋',
    category: 'industry',
    themes: ['electronics-technology'],
    defaultSettings: {
      title: 'Technical Specifications',
      collapsible: true,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Specifications' },
      { key: 'collapsible', label: 'Collapsible', type: 'toggle', defaultValue: true },
    ],
  },
  'compatibility-checker': {
    type: 'compatibility-checker',
    name: 'Compatibility Checker',
    description: 'Check device/accessory compatibility',
    icon: '🔌',
    category: 'industry',
    themes: ['electronics-technology'],
    defaultSettings: {
      title: 'Check Compatibility',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Compatibility' },
    ],
  },
  'bundle-builder': {
    type: 'bundle-builder',
    name: 'Bundle Builder',
    description: 'Create custom product bundles',
    icon: '📦',
    category: 'industry',
    themes: ['electronics-technology'],
    defaultSettings: {
      title: 'Build Your Bundle',
      showDiscount: true,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Build Your Bundle' },
      { key: 'showDiscount', label: 'Show Bundle Discount', type: 'toggle', defaultValue: true },
    ],
  },

  // ===== FOOD-SPECIFIC SECTIONS =====
  'menu-section': {
    type: 'menu-section',
    name: 'Menu Section',
    description: 'Restaurant-style menu layout',
    icon: '🍽️',
    category: 'industry',
    themes: ['food-beverages'],
    defaultSettings: {
      title: 'Our Menu',
      layout: 'cards',
      showPrices: true,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Our Menu' },
      { key: 'layout', label: 'Layout', type: 'select', defaultValue: 'cards', options: [
        { label: 'Cards', value: 'cards' },
        { label: 'List', value: 'list' },
        { label: 'Grid', value: 'grid' },
      ]},
      { key: 'showPrices', label: 'Show Prices', type: 'toggle', defaultValue: true },
    ],
  },
  'recipe-cards': {
    type: 'recipe-cards',
    name: 'Recipe Cards',
    description: 'Recipe showcase with ingredients',
    icon: '📖',
    category: 'industry',
    themes: ['food-beverages'],
    defaultSettings: {
      title: 'Recipes',
      showTime: true,
      showDifficulty: true,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Recipes' },
      { key: 'showTime', label: 'Show Cooking Time', type: 'toggle', defaultValue: true },
      { key: 'showDifficulty', label: 'Show Difficulty', type: 'toggle', defaultValue: true },
    ],
  },
  'nutrition-info': {
    type: 'nutrition-info',
    name: 'Nutrition Info',
    description: 'Nutritional facts display',
    icon: '🥗',
    category: 'industry',
    themes: ['food-beverages'],
    defaultSettings: {
      title: 'Nutrition Facts',
      showCalories: true,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Nutrition Facts' },
      { key: 'showCalories', label: 'Highlight Calories', type: 'toggle', defaultValue: true },
    ],
  },
  'ingredient-list': {
    type: 'ingredient-list',
    name: 'Ingredient List',
    description: 'Detailed ingredient breakdown',
    icon: '🧄',
    category: 'industry',
    themes: ['food-beverages'],
    defaultSettings: {
      title: 'Ingredients',
      showAllergens: true,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Ingredients' },
      { key: 'showAllergens', label: 'Highlight Allergens', type: 'toggle', defaultValue: true },
    ],
  },
  'meal-planner': {
    type: 'meal-planner',
    name: 'Meal Planner',
    description: 'Weekly meal planning tool',
    icon: '📅',
    category: 'industry',
    themes: ['food-beverages'],
    defaultSettings: {
      title: 'Plan Your Week',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Plan Your Week' },
    ],
  },

  // ===== HEALTH & BEAUTY-SPECIFIC SECTIONS =====
  'before-after-gallery': {
    type: 'before-after-gallery',
    name: 'Before & After',
    description: 'Before/after comparison slider',
    icon: '🔄',
    category: 'industry',
    themes: ['health-beauty'],
    defaultSettings: {
      title: 'See the Results',
      layout: 'slider',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Results' },
      { key: 'layout', label: 'Layout', type: 'select', defaultValue: 'slider', options: [
        { label: 'Slider', value: 'slider' },
        { label: 'Side by Side', value: 'sidebyside' },
      ]},
    ],
  },
  'ingredient-spotlight': {
    type: 'ingredient-spotlight',
    name: 'Ingredient Spotlight',
    description: 'Highlight key ingredients',
    icon: '🌿',
    category: 'industry',
    themes: ['health-beauty'],
    defaultSettings: {
      title: 'Key Ingredients',
      layout: 'cards',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Key Ingredients' },
    ],
  },
  'skincare-routine': {
    type: 'skincare-routine',
    name: 'Skincare Routine',
    description: 'Step-by-step routine builder',
    icon: '✨',
    category: 'industry',
    themes: ['health-beauty'],
    defaultSettings: {
      title: 'Your Routine',
      steps: 4,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Your Routine' },
      { key: 'steps', label: 'Number of Steps', type: 'number', defaultValue: 4, min: 3, max: 8 },
    ],
  },
  'beauty-quiz': {
    type: 'beauty-quiz',
    name: 'Beauty Quiz',
    description: 'Product recommendation quiz',
    icon: '❓',
    category: 'industry',
    themes: ['health-beauty'],
    defaultSettings: {
      title: 'Find Your Perfect Match',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Take the Quiz' },
    ],
  },

  // ===== TOYS & BABY-SPECIFIC SECTIONS =====
  'age-filter': {
    type: 'age-filter',
    name: 'Age Filter',
    description: 'Filter products by age range',
    icon: '👶',
    category: 'industry',
    themes: ['toys-baby'],
    defaultSettings: {
      title: 'Shop by Age',
      ranges: ['0-1', '1-3', '3-5', '5-8', '8+'],
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Shop by Age' },
    ],
  },
  'safety-badges': {
    type: 'safety-badges',
    name: 'Safety Badges',
    description: 'Safety certifications display',
    icon: '🛡️',
    category: 'industry',
    themes: ['toys-baby'],
    defaultSettings: {
      title: 'Safety First',
      showCertifications: true,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Safety First' },
    ],
  },
  'gift-finder': {
    type: 'gift-finder',
    name: 'Gift Finder',
    description: 'Interactive gift recommendation',
    icon: '🎁',
    category: 'industry',
    themes: ['toys-baby'],
    defaultSettings: {
      title: 'Find the Perfect Gift',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Gift Finder' },
    ],
  },
  'educational-value': {
    type: 'educational-value',
    name: 'Educational Value',
    description: 'Learning benefits highlight',
    icon: '📚',
    category: 'industry',
    themes: ['toys-baby'],
    defaultSettings: {
      title: 'Learning Benefits',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Learning Benefits' },
    ],
  },

  // ===== JEWELRY-SPECIFIC SECTIONS =====
  'ring-sizer': {
    type: 'ring-sizer',
    name: 'Ring Sizer',
    description: 'Interactive ring size finder',
    icon: '💍',
    category: 'industry',
    themes: ['jewelry-watches'],
    defaultSettings: {
      title: 'Find Your Ring Size',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Ring Sizer' },
    ],
  },
  'gemstone-guide': {
    type: 'gemstone-guide',
    name: 'Gemstone Guide',
    description: 'Educational gemstone information',
    icon: '💎',
    category: 'industry',
    themes: ['jewelry-watches'],
    defaultSettings: {
      title: 'Gemstone Guide',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Gemstone Guide' },
    ],
  },
  'luxury-showcase': {
    type: 'luxury-showcase',
    name: 'Luxury Showcase',
    description: 'Premium product spotlight',
    icon: '👑',
    category: 'industry',
    themes: ['jewelry-watches'],
    defaultSettings: {
      title: 'Exquisite Collection',
      layout: 'editorial',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Exquisite Collection' },
    ],
  },
  'craftsmanship-story': {
    type: 'craftsmanship-story',
    name: 'Craftsmanship Story',
    description: 'Brand heritage and craftsmanship',
    icon: '🎭',
    category: 'industry',
    themes: ['jewelry-watches'],
    defaultSettings: {
      title: 'Our Craftsmanship',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Our Craftsmanship' },
    ],
  },

  // ===== HOME & GARDEN-SPECIFIC SECTIONS =====
  'room-inspiration': {
    type: 'room-inspiration',
    name: 'Room Inspiration',
    description: 'Room design ideas with shop-the-look',
    icon: '🏠',
    category: 'industry',
    themes: ['home-garden'],
    defaultSettings: {
      title: 'Get Inspired',
      showProducts: true,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Get Inspired' },
      { key: 'showProducts', label: 'Show Tagged Products', type: 'toggle', defaultValue: true },
    ],
  },
  'dimension-guide': {
    type: 'dimension-guide',
    name: 'Dimension Guide',
    description: 'Furniture size guide with room planner',
    icon: '📐',
    category: 'industry',
    themes: ['home-garden'],
    defaultSettings: {
      title: 'Dimension Guide',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Dimensions' },
    ],
  },
  'material-showcase': {
    type: 'material-showcase',
    name: 'Material Showcase',
    description: 'Material options and swatches',
    icon: '🎨',
    category: 'industry',
    themes: ['home-garden'],
    defaultSettings: {
      title: 'Materials & Finishes',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Materials' },
    ],
  },
  'assembly-info': {
    type: 'assembly-info',
    name: 'Assembly Info',
    description: 'Assembly instructions and tools needed',
    icon: '🔧',
    category: 'industry',
    themes: ['home-garden'],
    defaultSettings: {
      title: 'Assembly',
      showTools: true,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Assembly' },
      { key: 'showTools', label: 'Show Tools Needed', type: 'toggle', defaultValue: true },
    ],
  },
};

// Helper to get sections available for a theme
export function getSectionsForTheme(themeId: BusinessTheme): CategorySectionDefinition[] {
  return Object.values(categorySectionRegistry).filter(
    section => section.themes === 'all' || section.themes.includes(themeId)
  );
}

// Helper to get sections by category for a theme
export function getSectionsByCategory(
  themeId: BusinessTheme,
  category: CategorySectionDefinition['category']
): CategorySectionDefinition[] {
  return getSectionsForTheme(themeId).filter(section => section.category === category);
}

// Helper to create a section instance
export function createSectionInstance(type: CategorySectionType, order: number): PageSectionConfig {
  const definition = categorySectionRegistry[type];
  return {
    id: `${type}-${Date.now()}-${order}`,
    type,
    enabled: true,
    order,
    settings: { ...definition.defaultSettings },
  };
}

// Get category labels
export function getCategoryLabels(): { id: string; label: string; icon: string }[] {
  return [
    { id: 'layout', label: 'Layout', icon: '📐' },
    { id: 'hero', label: 'Hero', icon: '🖼️' },
    { id: 'products', label: 'Products', icon: '🛍️' },
    { id: 'categories', label: 'Categories', icon: '📁' },
    { id: 'content', label: 'Content', icon: '📝' },
    { id: 'promo', label: 'Promotions', icon: '📢' },
    { id: 'industry', label: 'Industry-Specific', icon: '⭐' },
  ];
}
