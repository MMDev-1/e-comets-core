// V2 Section Registry - Maps section types to components and settings schemas
import React from 'react';

// V2 Section Types
export type V2SectionType = 
  | 'v2-header'
  | 'v2-premium-header'
  | 'v2-footer'
  | 'v2-top-bar'
  | 'v2-marquee-bar'
  | 'v2-hero-fullscreen'
  | 'v2-hero-split'
  | 'v2-hero-carousel'
  | 'v2-product-grid'
  | 'v2-product-carousel'
  | 'v2-premium-product-grid'
  | 'v2-category-grid'
  | 'v2-category-carousel'
  | 'v2-text-block'
  | 'v2-image-gallery'
  | 'v2-video-embed'
  | 'v2-testimonials'
  | 'v2-newsletter'
  | 'v2-trust-badges'
  | 'v2-promo-banner'
  | 'v2-flash-deals'
  | 'v2-featured-collection'
  | 'v2-breadcrumbs'
  // Industry-specific sections
  | 'v2-lookbook-grid'      // Fashion
  | 'v2-size-guide'         // Fashion
  | 'v2-spec-table'         // Electronics
  | 'v2-recipe-card'        // Food
  | 'v2-before-after'       // Health & Beauty
  | 'v2-age-filter'         // Toys & Baby
  | 'v2-jewelry-showcase'   // Jewelry
  | 'v2-room-visualizer';   // Home & Garden

// Setting field types
export type SettingFieldType = 
  | 'text' 
  | 'textarea' 
  | 'number' 
  | 'select' 
  | 'toggle' 
  | 'color' 
  | 'image' 
  | 'images' 
  | 'range'
  | 'date'
  | 'products'
  | 'categories';

export interface SettingField {
  key: string;
  label: string;
  type: SettingFieldType;
  defaultValue: unknown;
  options?: { label: string; value: string }[];
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  helpText?: string;
  required?: boolean;
}

export interface V2SectionDefinition {
  type: V2SectionType;
  name: string;
  description: string;
  icon: string;
  category: 'layout' | 'hero' | 'products' | 'categories' | 'content' | 'promo' | 'footer';
  componentName: string; // Store component name instead of component reference
  defaultSettings: Record<string, unknown>;
  settingsSchema: SettingField[];
  previewHeight?: string;
  supportsMultiple?: boolean;
}

// Section Definitions Registry
export const v2SectionRegistry: Record<V2SectionType, V2SectionDefinition> = {
  'v2-header': {
    type: 'v2-header',
    name: 'Header',
    description: 'Navigation header with logo, menu, search, and cart',
    icon: '🧭',
    category: 'layout',
    componentName: 'V2Header',
    defaultSettings: {
      storeName: 'My Store',
      isSticky: true,
      isTransparent: false,
      showSearch: true,
      showWishlist: true,
    },
    settingsSchema: [
      { key: 'storeName', label: 'Store Name', type: 'text', defaultValue: 'My Store', placeholder: 'Your store name' },
      { key: 'logo', label: 'Logo URL', type: 'image', defaultValue: '' },
      { key: 'isSticky', label: 'Sticky Header', type: 'toggle', defaultValue: true },
      { key: 'isTransparent', label: 'Transparent on Hero', type: 'toggle', defaultValue: false },
      { key: 'showSearch', label: 'Show Search', type: 'toggle', defaultValue: true },
      { key: 'showWishlist', label: 'Show Wishlist', type: 'toggle', defaultValue: true },
    ],
    supportsMultiple: false,
  },
  'v2-top-bar': {
    type: 'v2-top-bar',
    name: 'Top Announcement Bar',
    description: 'Rotating announcements with language and currency selectors',
    icon: '📢',
    category: 'layout',
    componentName: 'V2TopBar',
    defaultSettings: {
      announcements: [{ id: '1', text: '🎉 Free shipping on orders over $50!' }],
      autoRotate: true,
      rotationInterval: 5000,
      showLanguageSelector: false,
      showCurrencySelector: false,
      showPhone: false,
    },
    settingsSchema: [
      { key: 'announcements', label: 'Announcements', type: 'textarea', defaultValue: '', helpText: 'One announcement per line' },
      { key: 'autoRotate', label: 'Auto Rotate', type: 'toggle', defaultValue: true },
      { key: 'rotationInterval', label: 'Rotation Speed (ms)', type: 'number', defaultValue: 5000, min: 2000, max: 10000 },
      { key: 'showLanguageSelector', label: 'Language Selector', type: 'toggle', defaultValue: false },
      { key: 'showCurrencySelector', label: 'Currency Selector', type: 'toggle', defaultValue: false },
      { key: 'showPhone', label: 'Show Phone Number', type: 'toggle', defaultValue: false },
      { key: 'phoneNumber', label: 'Phone Number', type: 'text', defaultValue: '', placeholder: '+1 (800) 123-4567' },
    ],
    supportsMultiple: false,
  },
  'v2-marquee-bar': {
    type: 'v2-marquee-bar',
    name: 'Marquee Bar',
    description: 'Infinite scrolling announcement bar for premium stores',
    icon: '📜',
    category: 'layout',
    componentName: 'V2MarqueeBar',
    defaultSettings: {
      messages: ['Free Shipping Over $50', 'Built for Performance', 'Designed for Life'],
      speed: 30,
    },
    settingsSchema: [
      { key: 'messages', label: 'Messages (comma separated)', type: 'textarea', defaultValue: 'Free Shipping Over $50, Built for Performance', helpText: 'Messages to scroll' },
      { key: 'speed', label: 'Scroll Speed', type: 'number', defaultValue: 30, min: 10, max: 60 },
    ],
    supportsMultiple: false,
  },
  'v2-premium-header': {
    type: 'v2-premium-header',
    name: 'Premium Header',
    description: 'Centered logo header with split navigation - ideal for fashion stores',
    icon: '✨',
    category: 'layout',
    componentName: 'V2PremiumHeader',
    defaultSettings: {
      storeName: 'STORE',
    },
    settingsSchema: [
      { key: 'storeName', label: 'Store Name', type: 'text', defaultValue: 'STORE' },
      { key: 'logo', label: 'Logo URL', type: 'image', defaultValue: '' },
    ],
    supportsMultiple: false,
  },
  'v2-premium-product-grid': {
    type: 'v2-premium-product-grid',
    name: 'Premium Product Grid',
    description: 'Fashion-style product grid with size swatches on hover',
    icon: '👗',
    category: 'products',
    componentName: 'V2PremiumProductCard',
    defaultSettings: {
      title: 'New & Trending',
      columns: 4,
      limit: 8,
    },
    settingsSchema: [
      { key: 'title', label: 'Section Title', type: 'text', defaultValue: 'New & Trending' },
      { key: 'columns', label: 'Columns', type: 'select', defaultValue: '4', options: [
        { label: '2 Columns', value: '2' },
        { label: '3 Columns', value: '3' },
        { label: '4 Columns', value: '4' },
      ]},
      { key: 'limit', label: 'Products to Show', type: 'select', defaultValue: '8', options: [
        { label: '4 Products', value: '4' },
        { label: '8 Products', value: '8' },
        { label: '12 Products', value: '12' },
      ]},
    ],
    previewHeight: '500px',
  },
  'v2-hero-fullscreen': {
    type: 'v2-hero-fullscreen',
    name: 'Fullscreen Hero',
    description: 'Full-height hero with video/image background and overlay',
    icon: '🖼️',
    category: 'hero',
    componentName: 'V2HeroFullscreen',
    defaultSettings: {
      title: 'Welcome to Our Store',
      subtitle: 'Discover Amazing Products',
      description: 'Shop our latest collection of premium products.',
      backgroundType: 'image',
      backgroundOverlay: 'dark',
      contentAlignment: 'center',
      height: 'large',
      showScrollIndicator: true,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Welcome to Our Store', required: true },
      { key: 'subtitle', label: 'Subtitle', type: 'text', defaultValue: 'Discover Amazing Products' },
      { key: 'description', label: 'Description', type: 'textarea', defaultValue: '' },
      { key: 'backgroundType', label: 'Background Type', type: 'select', defaultValue: 'image', options: [
        { label: 'Image', value: 'image' },
        { label: 'Video', value: 'video' },
      ]},
      { key: 'backgroundImage', label: 'Background Image', type: 'image', defaultValue: '' },
      { key: 'backgroundVideo', label: 'Video URL', type: 'text', defaultValue: '', placeholder: 'https://...' },
      { key: 'backgroundOverlay', label: 'Overlay', type: 'select', defaultValue: 'dark', options: [
        { label: 'None', value: 'none' },
        { label: 'Light', value: 'light' },
        { label: 'Dark', value: 'dark' },
        { label: 'Gradient', value: 'gradient' },
      ]},
      { key: 'contentAlignment', label: 'Alignment', type: 'select', defaultValue: 'center', options: [
        { label: 'Left', value: 'left' },
        { label: 'Center', value: 'center' },
        { label: 'Right', value: 'right' },
      ]},
      { key: 'height', label: 'Height', type: 'select', defaultValue: 'large', options: [
        { label: 'Medium (70vh)', value: 'medium' },
        { label: 'Large (85vh)', value: 'large' },
        { label: 'Fullscreen', value: 'full' },
      ]},
      { key: 'primaryCtaText', label: 'Primary Button Text', type: 'text', defaultValue: 'Shop Now' },
      { key: 'primaryCtaLink', label: 'Primary Button Link', type: 'text', defaultValue: '/products' },
      { key: 'secondaryCtaText', label: 'Secondary Button Text', type: 'text', defaultValue: '' },
      { key: 'secondaryCtaLink', label: 'Secondary Button Link', type: 'text', defaultValue: '' },
      { key: 'showScrollIndicator', label: 'Show Scroll Indicator', type: 'toggle', defaultValue: true },
    ],
    previewHeight: '400px',
  },
  'v2-hero-split': {
    type: 'v2-hero-split',
    name: 'Split Hero',
    description: '50/50 layout with image and content side by side',
    icon: '🔲',
    category: 'hero',
    componentName: 'V2HeroSplit',
    defaultSettings: {
      title: 'New Collection',
      subtitle: 'Just Arrived',
      description: 'Explore our latest arrivals featuring premium quality products.',
      imagePosition: 'right',
      features: ['Free Shipping', '30-Day Returns', 'Secure Checkout'],
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'New Collection', required: true },
      { key: 'subtitle', label: 'Subtitle', type: 'text', defaultValue: 'Just Arrived' },
      { key: 'description', label: 'Description', type: 'textarea', defaultValue: '' },
      { key: 'image', label: 'Image', type: 'image', defaultValue: '' },
      { key: 'imagePosition', label: 'Image Position', type: 'select', defaultValue: 'right', options: [
        { label: 'Left', value: 'left' },
        { label: 'Right', value: 'right' },
      ]},
      { key: 'primaryCtaText', label: 'Primary Button', type: 'text', defaultValue: 'Shop Now' },
      { key: 'primaryCtaLink', label: 'Button Link', type: 'text', defaultValue: '/products' },
      { key: 'features', label: 'Features (comma separated)', type: 'text', defaultValue: 'Free Shipping, 30-Day Returns' },
    ],
    previewHeight: '350px',
  },
  'v2-hero-carousel': {
    type: 'v2-hero-carousel',
    name: 'Hero Carousel',
    description: 'Multi-slide hero with autoplay and navigation',
    icon: '🎠',
    category: 'hero',
    componentName: 'V2HeroCarousel',
    defaultSettings: {
      slides: [
        { id: '1', title: 'Summer Collection', subtitle: 'Shop Now', image: '' },
        { id: '2', title: 'New Arrivals', subtitle: 'Discover More', image: '' },
      ],
      autoPlay: true,
      interval: 5000,
      showArrows: true,
      showDots: true,
      height: 'large',
    },
    settingsSchema: [
      { key: 'autoPlay', label: 'Auto Play', type: 'toggle', defaultValue: true },
      { key: 'interval', label: 'Slide Interval (ms)', type: 'number', defaultValue: 5000, min: 2000, max: 10000 },
      { key: 'showArrows', label: 'Show Navigation Arrows', type: 'toggle', defaultValue: true },
      { key: 'showDots', label: 'Show Dots', type: 'toggle', defaultValue: true },
      { key: 'height', label: 'Height', type: 'select', defaultValue: 'large', options: [
        { label: 'Medium', value: 'medium' },
        { label: 'Large', value: 'large' },
        { label: 'Fullscreen', value: 'full' },
      ]},
    ],
    previewHeight: '400px',
  },
  'v2-product-grid': {
    type: 'v2-product-grid',
    name: 'Product Grid',
    description: 'Responsive grid of product cards with lazy loading',
    icon: '🛍️',
    category: 'products',
    componentName: 'V2ProductGrid',
    defaultSettings: {
      title: 'Featured Products',
      columns: 4,
      limit: 8,
      showFilters: false,
    },
    settingsSchema: [
      { key: 'title', label: 'Section Title', type: 'text', defaultValue: 'Featured Products' },
      { key: 'columns', label: 'Columns', type: 'select', defaultValue: '4', options: [
        { label: '2 Columns', value: '2' },
        { label: '3 Columns', value: '3' },
        { label: '4 Columns', value: '4' },
        { label: '5 Columns', value: '5' },
      ]},
      { key: 'limit', label: 'Products to Show', type: 'select', defaultValue: '8', options: [
        { label: '4 Products', value: '4' },
        { label: '8 Products', value: '8' },
        { label: '12 Products', value: '12' },
        { label: '16 Products', value: '16' },
      ]},
      { key: 'productSource', label: 'Product Source', type: 'select', defaultValue: 'featured', options: [
        { label: 'Featured', value: 'featured' },
        { label: 'Best Sellers', value: 'bestsellers' },
        { label: 'New Arrivals', value: 'new' },
        { label: 'On Sale', value: 'sale' },
        { label: 'Specific Category', value: 'category' },
      ]},
    ],
    previewHeight: '500px',
  },
  'v2-product-carousel': {
    type: 'v2-product-carousel',
    name: 'Product Carousel',
    description: 'Horizontal scrolling product slider with navigation',
    icon: '🎯',
    category: 'products',
    componentName: 'V2ProductCarousel',
    defaultSettings: {
      title: 'You May Also Like',
      subtitle: 'Based on your browsing',
      slidesToShow: 4,
      showArrows: true,
      autoPlay: false,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'You May Also Like' },
      { key: 'subtitle', label: 'Subtitle', type: 'text', defaultValue: '' },
      { key: 'slidesToShow', label: 'Slides Visible', type: 'select', defaultValue: '4', options: [
        { label: '2 Slides', value: '2' },
        { label: '3 Slides', value: '3' },
        { label: '4 Slides', value: '4' },
        { label: '5 Slides', value: '5' },
      ]},
      { key: 'showArrows', label: 'Show Arrows', type: 'toggle', defaultValue: true },
      { key: 'autoPlay', label: 'Auto Play', type: 'toggle', defaultValue: false },
      { key: 'viewAllLink', label: 'View All Link', type: 'text', defaultValue: '/products' },
    ],
    previewHeight: '400px',
  },
  'v2-category-grid': {
    type: 'v2-category-grid',
    name: 'Category Grid',
    description: 'Grid of category cards with images and hover effects',
    icon: '📁',
    category: 'categories',
    componentName: 'V2CategoryGrid',
    defaultSettings: {
      title: 'Shop by Category',
      subtitle: 'Explore our collections',
      columns: 4,
      layout: 'square',
      overlayStyle: 'gradient',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Shop by Category' },
      { key: 'subtitle', label: 'Subtitle', type: 'text', defaultValue: '' },
      { key: 'columns', label: 'Columns', type: 'select', defaultValue: '4', options: [
        { label: '2 Columns', value: '2' },
        { label: '3 Columns', value: '3' },
        { label: '4 Columns', value: '4' },
        { label: '6 Columns', value: '6' },
      ]},
      { key: 'layout', label: 'Card Layout', type: 'select', defaultValue: 'square', options: [
        { label: 'Square', value: 'square' },
        { label: 'Portrait', value: 'portrait' },
        { label: 'Landscape', value: 'landscape' },
      ]},
      { key: 'overlayStyle', label: 'Overlay Style', type: 'select', defaultValue: 'gradient', options: [
        { label: 'None', value: 'none' },
        { label: 'Solid', value: 'solid' },
        { label: 'Gradient', value: 'gradient' },
      ]},
    ],
    previewHeight: '350px',
  },
  'v2-category-carousel': {
    type: 'v2-category-carousel',
    name: 'Category Carousel',
    description: 'Horizontal scrolling category tiles',
    icon: '🔄',
    category: 'categories',
    componentName: 'V2CategoryCarousel',
    defaultSettings: {
      title: 'Browse Categories',
      style: 'card',
      itemsToShow: 6,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Browse Categories' },
      { key: 'style', label: 'Card Style', type: 'select', defaultValue: 'card', options: [
        { label: 'Cards', value: 'card' },
        { label: 'Circles', value: 'circle' },
        { label: 'Pills', value: 'pill' },
      ]},
      { key: 'itemsToShow', label: 'Items to Show', type: 'number', defaultValue: 6, min: 3, max: 10 },
    ],
    previewHeight: '200px',
  },
  'v2-text-block': {
    type: 'v2-text-block',
    name: 'Text Block',
    description: 'Rich text content with headings, body, and CTAs',
    icon: '📝',
    category: 'content',
    componentName: 'V2TextBlock',
    defaultSettings: {
      heading: 'Our Story',
      subheading: 'About Us',
      content: '<p>Share your brand story and connect with customers.</p>',
      alignment: 'center',
      maxWidth: 'md',
      paddingY: 'lg',
    },
    settingsSchema: [
      { key: 'heading', label: 'Heading', type: 'text', defaultValue: 'Our Story' },
      { key: 'subheading', label: 'Subheading', type: 'text', defaultValue: '' },
      { key: 'content', label: 'Content (HTML)', type: 'textarea', defaultValue: '' },
      { key: 'alignment', label: 'Alignment', type: 'select', defaultValue: 'center', options: [
        { label: 'Left', value: 'left' },
        { label: 'Center', value: 'center' },
        { label: 'Right', value: 'right' },
      ]},
      { key: 'maxWidth', label: 'Max Width', type: 'select', defaultValue: 'md', options: [
        { label: 'Small', value: 'sm' },
        { label: 'Medium', value: 'md' },
        { label: 'Large', value: 'lg' },
        { label: 'Full', value: 'full' },
      ]},
      { key: 'ctaText', label: 'Button Text', type: 'text', defaultValue: '' },
      { key: 'ctaLink', label: 'Button Link', type: 'text', defaultValue: '' },
    ],
    previewHeight: '200px',
  },
  'v2-image-gallery': {
    type: 'v2-image-gallery',
    name: 'Image Gallery',
    description: 'Masonry or grid photo gallery with lightbox',
    icon: '🖼️',
    category: 'content',
    componentName: 'V2ImageGallery',
    defaultSettings: {
      title: 'Gallery',
      layout: 'grid',
      columns: 3,
      lightbox: true,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Gallery' },
      { key: 'layout', label: 'Layout', type: 'select', defaultValue: 'grid', options: [
        { label: 'Grid', value: 'grid' },
        { label: 'Masonry', value: 'masonry' },
      ]},
      { key: 'columns', label: 'Columns', type: 'select', defaultValue: '3', options: [
        { label: '2 Columns', value: '2' },
        { label: '3 Columns', value: '3' },
        { label: '4 Columns', value: '4' },
      ]},
      { key: 'lightbox', label: 'Enable Lightbox', type: 'toggle', defaultValue: true },
    ],
    previewHeight: '300px',
  },
  'v2-video-embed': {
    type: 'v2-video-embed',
    name: 'Video Embed',
    description: 'Embed YouTube, Vimeo, or custom video',
    icon: '🎬',
    category: 'content',
    componentName: 'V2VideoEmbed',
    defaultSettings: {
      title: 'Watch Our Story',
      subtitle: '',
      videoUrl: '',
      aspectRatio: '16:9',
      layout: 'contained',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: '' },
      { key: 'subtitle', label: 'Subtitle', type: 'text', defaultValue: '' },
      { key: 'videoUrl', label: 'Video URL', type: 'text', defaultValue: '', placeholder: 'https://youtube.com/watch?v=...' },
      { key: 'aspectRatio', label: 'Aspect Ratio', type: 'select', defaultValue: '16:9', options: [
        { label: '16:9', value: '16:9' },
        { label: '4:3', value: '4:3' },
        { label: '1:1', value: '1:1' },
      ]},
      { key: 'layout', label: 'Layout', type: 'select', defaultValue: 'contained', options: [
        { label: 'Contained', value: 'contained' },
        { label: 'Full Width', value: 'full-width' },
      ]},
    ],
    previewHeight: '300px',
  },
  'v2-testimonials': {
    type: 'v2-testimonials',
    name: 'Testimonials',
    description: 'Customer reviews carousel or grid',
    icon: '💬',
    category: 'content',
    componentName: 'V2Testimonials',
    defaultSettings: {
      title: 'What Our Customers Say',
      subtitle: 'Real reviews from real customers',
      layout: 'carousel',
      showRating: true,
      showAvatar: true,
      autoplay: true,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'What Our Customers Say' },
      { key: 'subtitle', label: 'Subtitle', type: 'text', defaultValue: '' },
      { key: 'layout', label: 'Layout', type: 'select', defaultValue: 'carousel', options: [
        { label: 'Carousel', value: 'carousel' },
        { label: 'Grid', value: 'grid' },
        { label: 'Masonry', value: 'masonry' },
      ]},
      { key: 'showRating', label: 'Show Rating', type: 'toggle', defaultValue: true },
      { key: 'showAvatar', label: 'Show Avatar', type: 'toggle', defaultValue: true },
      { key: 'autoplay', label: 'Auto Play', type: 'toggle', defaultValue: true },
    ],
    previewHeight: '300px',
  },
  'v2-newsletter': {
    type: 'v2-newsletter',
    name: 'Newsletter',
    description: 'Email subscription section with validation',
    icon: '📧',
    category: 'content',
    componentName: 'V2Newsletter',
    defaultSettings: {
      title: 'Stay in the Loop',
      subtitle: 'Subscribe for exclusive offers and updates',
      backgroundColor: 'muted',
      layout: 'stacked',
      buttonText: 'Subscribe',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Stay in the Loop' },
      { key: 'subtitle', label: 'Subtitle', type: 'text', defaultValue: 'Subscribe for exclusive offers' },
      { key: 'buttonText', label: 'Button Text', type: 'text', defaultValue: 'Subscribe' },
      { key: 'backgroundColor', label: 'Background', type: 'select', defaultValue: 'muted', options: [
        { label: 'Muted', value: 'muted' },
        { label: 'Primary', value: 'primary' },
        { label: 'Transparent', value: 'transparent' },
      ]},
      { key: 'layout', label: 'Layout', type: 'select', defaultValue: 'stacked', options: [
        { label: 'Stacked', value: 'stacked' },
        { label: 'Inline', value: 'inline' },
        { label: 'Split', value: 'split' },
      ]},
    ],
    previewHeight: '200px',
  },
  'v2-trust-badges': {
    type: 'v2-trust-badges',
    name: 'Trust Badges',
    description: 'Shipping, security, and guarantee icons',
    icon: '🛡️',
    category: 'content',
    componentName: 'V2TrustBadges',
    defaultSettings: {
      layout: 'inline',
      showDescriptions: true,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: '' },
      { key: 'layout', label: 'Layout', type: 'select', defaultValue: 'inline', options: [
        { label: 'Inline', value: 'inline' },
        { label: 'Cards', value: 'cards' },
      ]},
      { key: 'columns', label: 'Columns', type: 'select', defaultValue: '4', options: [
        { label: '3 Columns', value: '3' },
        { label: '4 Columns', value: '4' },
      ]},
      { key: 'showDescriptions', label: 'Show Descriptions', type: 'toggle', defaultValue: true },
    ],
    previewHeight: '150px',
  },
  'v2-promo-banner': {
    type: 'v2-promo-banner',
    name: 'Promo Banner',
    description: 'Full-width promotional banner with countdown',
    icon: '🏷️',
    category: 'promo',
    componentName: 'V2PromoBanner',
    defaultSettings: {
      title: 'Summer Sale',
      subtitle: 'Up to 50% off selected items',
      layout: 'centered',
      size: 'md',
      showCountdown: false,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Summer Sale', required: true },
      { key: 'subtitle', label: 'Subtitle', type: 'text', defaultValue: '' },
      { key: 'ctaText', label: 'Button Text', type: 'text', defaultValue: 'Shop Now' },
      { key: 'ctaLink', label: 'Button Link', type: 'text', defaultValue: '/sale' },
      { key: 'layout', label: 'Layout', type: 'select', defaultValue: 'centered', options: [
        { label: 'Centered', value: 'centered' },
        { label: 'Left Aligned', value: 'left' },
        { label: 'Split', value: 'split' },
      ]},
      { key: 'size', label: 'Size', type: 'select', defaultValue: 'md', options: [
        { label: 'Small', value: 'sm' },
        { label: 'Medium', value: 'md' },
        { label: 'Large', value: 'lg' },
      ]},
      { key: 'showCountdown', label: 'Show Countdown', type: 'toggle', defaultValue: false },
      { key: 'countdownEndDate', label: 'Countdown End Date', type: 'date', defaultValue: '' },
    ],
    previewHeight: '200px',
  },
  'v2-flash-deals': {
    type: 'v2-flash-deals',
    name: 'Flash Deals',
    description: 'Countdown timer with sale products',
    icon: '⚡',
    category: 'promo',
    componentName: 'V2FlashDeals',
    defaultSettings: {
      title: '⚡ Flash Deals',
      subtitle: 'Limited time offers',
      layout: 'carousel',
      backgroundColor: 'destructive',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: '⚡ Flash Deals' },
      { key: 'subtitle', label: 'Subtitle', type: 'text', defaultValue: 'Limited time offers' },
      { key: 'endDate', label: 'End Date', type: 'date', defaultValue: '' },
      { key: 'layout', label: 'Layout', type: 'select', defaultValue: 'carousel', options: [
        { label: 'Carousel', value: 'carousel' },
        { label: 'Grid', value: 'grid' },
      ]},
      { key: 'backgroundColor', label: 'Background Color', type: 'select', defaultValue: 'destructive', options: [
        { label: 'Red (Destructive)', value: 'destructive' },
        { label: 'Primary', value: 'primary' },
        { label: 'Dark', value: 'dark' },
      ]},
    ],
    previewHeight: '400px',
  },
  'v2-featured-collection': {
    type: 'v2-featured-collection',
    name: 'Featured Collection',
    description: 'Curated product set with badge and CTA',
    icon: '⭐',
    category: 'products',
    componentName: 'V2FeaturedCollection',
    defaultSettings: {
      title: 'Best Sellers',
      subtitle: 'Our most popular products',
      badge: 'Trending',
      columns: 4,
      limit: 8,
      ctaText: 'View All',
      ctaLink: '/collections/best-sellers',
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Best Sellers' },
      { key: 'subtitle', label: 'Subtitle', type: 'text', defaultValue: '' },
      { key: 'badge', label: 'Badge Text', type: 'text', defaultValue: 'Trending' },
      { key: 'columns', label: 'Columns', type: 'select', defaultValue: '4', options: [
        { label: '3 Columns', value: '3' },
        { label: '4 Columns', value: '4' },
        { label: '5 Columns', value: '5' },
      ]},
      { key: 'limit', label: 'Products', type: 'select', defaultValue: '8', options: [
        { label: '4', value: '4' },
        { label: '8', value: '8' },
        { label: '12', value: '12' },
      ]},
      { key: 'ctaText', label: 'CTA Text', type: 'text', defaultValue: 'View All' },
      { key: 'ctaLink', label: 'CTA Link', type: 'text', defaultValue: '/collections' },
    ],
    previewHeight: '450px',
  },
  'v2-footer': {
    type: 'v2-footer',
    name: 'Footer',
    description: 'Site footer with links, newsletter, and social',
    icon: '📍',
    category: 'footer',
    componentName: 'V2Footer',
    defaultSettings: {
      showNewsletter: true,
      showPaymentIcons: true,
      showTrustBadges: true,
    },
    settingsSchema: [
      { key: 'description', label: 'Store Description', type: 'textarea', defaultValue: '' },
      { key: 'showNewsletter', label: 'Show Newsletter', type: 'toggle', defaultValue: true },
      { key: 'showPaymentIcons', label: 'Show Payment Icons', type: 'toggle', defaultValue: true },
      { key: 'showTrustBadges', label: 'Show Trust Badges', type: 'toggle', defaultValue: true },
    ],
    supportsMultiple: false,
  },
  'v2-breadcrumbs': {
    type: 'v2-breadcrumbs',
    name: 'Breadcrumbs',
    description: 'Navigation breadcrumbs with structured data',
    icon: '🔗',
    category: 'layout',
    componentName: 'V2Breadcrumbs',
    defaultSettings: {
      showHome: true,
      separator: 'chevron',
    },
    settingsSchema: [
      { key: 'showHome', label: 'Show Home Link', type: 'toggle', defaultValue: true },
      { key: 'separator', label: 'Separator', type: 'select', defaultValue: 'chevron', options: [
        { label: 'Chevron >', value: 'chevron' },
        { label: 'Slash /', value: 'slash' },
        { label: 'Arrow →', value: 'arrow' },
      ]},
    ],
    previewHeight: '50px',
  },
  // Industry-Specific Sections
  'v2-lookbook-grid': {
    type: 'v2-lookbook-grid',
    name: 'Lookbook Grid',
    description: 'Fashion lookbook with shoppable hotspots',
    icon: '👗',
    category: 'content',
    componentName: 'V2LookbookGrid',
    defaultSettings: {
      title: 'Shop The Look',
      subtitle: 'Get inspired by our curated collections',
      layout: 'grid',
      columns: 2,
      showHotspots: true,
      enableLightbox: true,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Shop The Look' },
      { key: 'subtitle', label: 'Subtitle', type: 'text', defaultValue: 'Get inspired by our curated collections' },
      { key: 'layout', label: 'Layout', type: 'select', defaultValue: 'grid', options: [
        { label: 'Grid', value: 'grid' },
        { label: 'Masonry', value: 'masonry' },
        { label: 'Featured', value: 'featured' },
      ]},
      { key: 'columns', label: 'Columns', type: 'select', defaultValue: '2', options: [
        { label: '2 Columns', value: '2' },
        { label: '3 Columns', value: '3' },
        { label: '4 Columns', value: '4' },
      ]},
      { key: 'showHotspots', label: 'Show Hotspots', type: 'toggle', defaultValue: true },
      { key: 'enableLightbox', label: 'Enable Lightbox', type: 'toggle', defaultValue: true },
    ],
    supportsMultiple: true,
  },
  'v2-size-guide': {
    type: 'v2-size-guide',
    name: 'Size Guide',
    description: 'Size chart with measurement calculator',
    icon: '📏',
    category: 'content',
    componentName: 'V2SizeGuide',
    defaultSettings: {
      title: 'Size Guide',
      subtitle: 'Find your perfect fit',
      productType: 'tops',
      unit: 'cm',
      showCalculator: true,
      showFitTips: true,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Size Guide' },
      { key: 'subtitle', label: 'Subtitle', type: 'text', defaultValue: 'Find your perfect fit' },
      { key: 'productType', label: 'Product Type', type: 'select', defaultValue: 'tops', options: [
        { label: 'Tops', value: 'tops' },
        { label: 'Bottoms', value: 'bottoms' },
        { label: 'Dresses', value: 'dresses' },
        { label: 'Shoes', value: 'shoes' },
      ]},
      { key: 'unit', label: 'Unit', type: 'select', defaultValue: 'cm', options: [
        { label: 'Centimeters', value: 'cm' },
        { label: 'Inches', value: 'inches' },
      ]},
      { key: 'showCalculator', label: 'Show Calculator', type: 'toggle', defaultValue: true },
      { key: 'showFitTips', label: 'Show Fit Tips', type: 'toggle', defaultValue: true },
    ],
    supportsMultiple: false,
  },
  'v2-spec-table': {
    type: 'v2-spec-table',
    name: 'Spec Comparison Table',
    description: 'Product specification comparison for electronics',
    icon: '📊',
    category: 'products',
    componentName: 'V2SpecTable',
    defaultSettings: {
      title: 'Compare Models',
      subtitle: 'Find the perfect device for your needs',
      highlightDifferences: true,
      stickyHeader: true,
      showPricing: true,
      showRatings: true,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Compare Models' },
      { key: 'subtitle', label: 'Subtitle', type: 'text', defaultValue: 'Find the perfect device for your needs' },
      { key: 'highlightDifferences', label: 'Highlight Differences', type: 'toggle', defaultValue: true },
      { key: 'stickyHeader', label: 'Sticky Header', type: 'toggle', defaultValue: true },
      { key: 'showPricing', label: 'Show Pricing', type: 'toggle', defaultValue: true },
      { key: 'showRatings', label: 'Show Ratings', type: 'toggle', defaultValue: true },
    ],
    supportsMultiple: true,
  },
  'v2-recipe-card': {
    type: 'v2-recipe-card',
    name: 'Recipe Cards',
    description: 'Recipe showcase with shoppable ingredients',
    icon: '🍳',
    category: 'content',
    componentName: 'V2RecipeCard',
    defaultSettings: {
      title: 'Featured Recipes',
      subtitle: 'Cook something delicious with our ingredients',
      layout: 'grid',
      columns: 3,
      showIngredients: true,
      showNutrition: true,
      showAddAllToCart: true,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Featured Recipes' },
      { key: 'subtitle', label: 'Subtitle', type: 'text', defaultValue: 'Cook something delicious with our ingredients' },
      { key: 'layout', label: 'Layout', type: 'select', defaultValue: 'grid', options: [
        { label: 'Grid', value: 'grid' },
        { label: 'Carousel', value: 'carousel' },
        { label: 'Featured', value: 'featured' },
      ]},
      { key: 'columns', label: 'Columns', type: 'select', defaultValue: '3', options: [
        { label: '2 Columns', value: '2' },
        { label: '3 Columns', value: '3' },
        { label: '4 Columns', value: '4' },
      ]},
      { key: 'showIngredients', label: 'Show Ingredients', type: 'toggle', defaultValue: true },
      { key: 'showNutrition', label: 'Show Nutrition', type: 'toggle', defaultValue: true },
      { key: 'showAddAllToCart', label: 'Add All to Cart', type: 'toggle', defaultValue: true },
    ],
    supportsMultiple: true,
  },
  'v2-before-after': {
    type: 'v2-before-after',
    name: 'Before/After Gallery',
    description: 'Transformation slider for health & beauty',
    icon: '✨',
    category: 'content',
    componentName: 'V2BeforeAfter',
    defaultSettings: {
      title: 'Real Results',
      subtitle: 'See the transformation our customers experience',
      layout: 'grid',
      showProduct: true,
      showTestimonial: true,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Real Results' },
      { key: 'subtitle', label: 'Subtitle', type: 'text', defaultValue: 'See the transformation our customers experience' },
      { key: 'layout', label: 'Layout', type: 'select', defaultValue: 'grid', options: [
        { label: 'Single', value: 'single' },
        { label: 'Grid', value: 'grid' },
        { label: 'Carousel', value: 'carousel' },
      ]},
      { key: 'showProduct', label: 'Show Product', type: 'toggle', defaultValue: true },
      { key: 'showTestimonial', label: 'Show Testimonial', type: 'toggle', defaultValue: true },
    ],
    supportsMultiple: true,
  },
  'v2-age-filter': {
    type: 'v2-age-filter',
    name: 'Age Filter',
    description: 'Shop by age range for toys & baby products',
    icon: '🧸',
    category: 'categories',
    componentName: 'V2AgeFilter',
    defaultSettings: {
      title: 'Shop by Age',
      subtitle: 'Find the perfect toy for every stage',
      layout: 'cards',
      showCounts: true,
      showDescriptions: true,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Shop by Age' },
      { key: 'subtitle', label: 'Subtitle', type: 'text', defaultValue: 'Find the perfect toy for every stage' },
      { key: 'layout', label: 'Layout', type: 'select', defaultValue: 'cards', options: [
        { label: 'Horizontal', value: 'horizontal' },
        { label: 'Vertical', value: 'vertical' },
        { label: 'Cards', value: 'cards' },
      ]},
      { key: 'showCounts', label: 'Show Product Counts', type: 'toggle', defaultValue: true },
      { key: 'showDescriptions', label: 'Show Descriptions', type: 'toggle', defaultValue: true },
    ],
    supportsMultiple: false,
  },
  'v2-jewelry-showcase': {
    type: 'v2-jewelry-showcase',
    name: 'Jewelry Showcase',
    description: 'Luxury jewelry display with 360° view',
    icon: '💎',
    category: 'products',
    componentName: 'V2JewelryShowcase',
    defaultSettings: {
      title: 'Fine Jewelry',
      subtitle: 'Exquisite craftsmanship, timeless elegance',
      layout: 'grid',
      show360View: true,
      showSpecs: true,
      showCertification: true,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Fine Jewelry' },
      { key: 'subtitle', label: 'Subtitle', type: 'text', defaultValue: 'Exquisite craftsmanship, timeless elegance' },
      { key: 'layout', label: 'Layout', type: 'select', defaultValue: 'grid', options: [
        { label: 'Single', value: 'single' },
        { label: 'Grid', value: 'grid' },
        { label: 'Masonry', value: 'masonry' },
      ]},
      { key: 'show360View', label: 'Show 360° View', type: 'toggle', defaultValue: true },
      { key: 'showSpecs', label: 'Show Specs', type: 'toggle', defaultValue: true },
      { key: 'showCertification', label: 'Show Certification', type: 'toggle', defaultValue: true },
    ],
    supportsMultiple: true,
  },
  'v2-room-visualizer': {
    type: 'v2-room-visualizer',
    name: 'Room Visualizer',
    description: 'Room scene builder for home & garden',
    icon: '🏡',
    category: 'content',
    componentName: 'V2RoomVisualizer',
    defaultSettings: {
      title: 'Design Your Space',
      subtitle: 'Visualize products in real room settings',
      showProductPanel: true,
      allowCustomization: true,
    },
    settingsSchema: [
      { key: 'title', label: 'Title', type: 'text', defaultValue: 'Design Your Space' },
      { key: 'subtitle', label: 'Subtitle', type: 'text', defaultValue: 'Visualize products in real room settings' },
      { key: 'showProductPanel', label: 'Show Product Panel', type: 'toggle', defaultValue: true },
      { key: 'allowCustomization', label: 'Allow Customization', type: 'toggle', defaultValue: true },
    ],
    supportsMultiple: true,
  },
};

// Get sections by category
export function getSectionsByCategory(category: V2SectionDefinition['category']): V2SectionDefinition[] {
  return Object.values(v2SectionRegistry).filter(s => s.category === category);
}

// Get all section categories (including industry)
export function getSectionCategories(): { id: string; label: string; icon: string }[] {
  return [
    { id: 'layout', label: 'Layout', icon: '🧱' },
    { id: 'hero', label: 'Hero', icon: '🖼️' },
    { id: 'products', label: 'Products', icon: '🛍️' },
    { id: 'categories', label: 'Categories', icon: '📁' },
    { id: 'content', label: 'Content', icon: '📝' },
    { id: 'promo', label: 'Promotional', icon: '🏷️' },
    { id: 'footer', label: 'Footer', icon: '📍' },
    { id: 'industry', label: 'Industry-Specific', icon: '🏭' },
  ];
}

// Create a new section config
export interface V2SectionConfig {
  id: string;
  type: V2SectionType;
  enabled: boolean;
  settings: Record<string, unknown>;
  visibleOnDesktop: boolean;
  visibleOnMobile: boolean;
}

export function createV2Section(type: V2SectionType): V2SectionConfig {
  const def = v2SectionRegistry[type];
  return {
    id: `${type}-${Date.now()}`,
    type,
    enabled: true,
    settings: { ...def.defaultSettings },
    visibleOnDesktop: true,
    visibleOnMobile: true,
  };
}
