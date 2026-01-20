// PageBuilder Configuration - Section Types and Settings
import { ThemeId } from '@/themes/types';

export type SectionType = 
  | 'hero'
  | 'hero-split'
  | 'hero-video'
  | 'category-grid'
  | 'category-carousel'
  | 'product-grid'
  | 'product-carousel'
  | 'featured-products'
  | 'banner-full'
  | 'banner-split'
  | 'testimonials'
  | 'newsletter'
  | 'trust-badges'
  | 'instagram-feed'
  | 'text-block'
  | 'image-gallery'
  | 'countdown'
  | 'announcement-bar'
  | 'brand-logos'
  | 'before-after'
  | 'featured-collection'
  | 'marquee-banner';

export interface SectionConfig {
  id: string;
  type: SectionType;
  title: string;
  enabled: boolean;
  settings: Record<string, unknown>;
}

export interface PageConfig {
  id: string;
  name: string;
  slug: string;
  sections: SectionConfig[];
}

export interface StoreThemeConfig {
  themeId: ThemeId;
  pages: {
    homepage: PageConfig;
    collection: PageConfig;
    product: PageConfig;
  };
  header: {
    style: 'minimal' | 'classic' | 'mega' | 'split';
    showAnnouncement: boolean;
    announcementText: string;
    showSearch: boolean;
    showWishlist: boolean;
    showCart: boolean;
  };
  footer: {
    columns: number;
    showNewsletter: boolean;
    showSocial: boolean;
    copyrightText: string;
  };
  customCss?: string;
}

// Default section configurations per theme
export function getDefaultSections(themeId: ThemeId): SectionConfig[] {
  const baseSections: SectionConfig[] = [
    {
      id: 'hero-1',
      type: 'hero',
      title: 'Hero Banner',
      enabled: true,
      settings: {},
    },
    {
      id: 'categories-1',
      type: 'category-grid',
      title: 'Shop by Category',
      enabled: true,
      settings: { columns: 4 },
    },
    {
      id: 'products-1',
      type: 'product-grid',
      title: 'Featured Products',
      enabled: true,
      settings: { limit: 8 },
    },
    {
      id: 'newsletter-1',
      type: 'newsletter',
      title: 'Newsletter Signup',
      enabled: true,
      settings: {},
    },
  ];

  // Theme-specific additions
  switch (themeId) {
    case 'fashion':
      return [
        ...baseSections.slice(0, 1),
        {
          id: 'banner-split-1',
          type: 'banner-split',
          title: 'Split Banner',
          enabled: true,
          settings: {},
        },
        ...baseSections.slice(1),
        {
          id: 'instagram-1',
          type: 'instagram-feed',
          title: 'Instagram Feed',
          enabled: true,
          settings: {},
        },
      ];
    case 'beauty':
      return [
        ...baseSections.slice(0, 2),
        {
          id: 'before-after-1',
          type: 'before-after',
          title: 'Before & After',
          enabled: true,
          settings: {},
        },
        {
          id: 'testimonials-1',
          type: 'testimonials',
          title: 'Customer Reviews',
          enabled: true,
          settings: {},
        },
        ...baseSections.slice(2),
      ];
    case 'electronics':
      return [
        {
          id: 'countdown-1',
          type: 'countdown',
          title: 'Flash Sale Countdown',
          enabled: true,
          settings: { endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() },
        },
        ...baseSections,
        {
          id: 'trust-badges-1',
          type: 'trust-badges',
          title: 'Trust Badges',
          enabled: true,
          settings: {},
        },
        {
          id: 'brand-logos-1',
          type: 'brand-logos',
          title: 'Featured Brands',
          enabled: true,
          settings: {},
        },
      ];
    case 'food':
      return [
        ...baseSections,
        {
          id: 'featured-collection-1',
          type: 'featured-collection',
          title: 'Featured Collection',
          enabled: true,
          settings: {},
        },
      ];
    case 'jewelry':
      return [
        {
          id: 'hero-video-1',
          type: 'hero-video',
          title: 'Video Hero',
          enabled: true,
          settings: {},
        },
        ...baseSections.slice(1),
        {
          id: 'testimonials-1',
          type: 'testimonials',
          title: 'Customer Stories',
          enabled: true,
          settings: {},
        },
      ];
    case 'home':
      return [
        ...baseSections,
        {
          id: 'image-gallery-1',
          type: 'image-gallery',
          title: 'Room Inspiration',
          enabled: true,
          settings: {},
        },
      ];
    case 'kids':
      return [
        {
          id: 'marquee-1',
          type: 'marquee-banner',
          title: 'Announcement Marquee',
          enabled: true,
          settings: {},
        },
        ...baseSections,
      ];
    default:
      return baseSections;
  }
}

export function getDefaultPageConfig(themeId: ThemeId): StoreThemeConfig {
  return {
    themeId,
    pages: {
      homepage: {
        id: 'homepage',
        name: 'Homepage',
        slug: '',
        sections: getDefaultSections(themeId),
      },
      collection: {
        id: 'collection',
        name: 'Collection',
        slug: 'products',
        sections: [],
      },
      product: {
        id: 'product',
        name: 'Product',
        slug: 'product',
        sections: [],
      },
    },
    header: {
      style: 'split',
      showAnnouncement: true,
      announcementText: 'FREE SHIPPING ON ORDERS OVER $100',
      showSearch: true,
      showWishlist: true,
      showCart: true,
    },
    footer: {
      columns: 4,
      showNewsletter: true,
      showSocial: true,
      copyrightText: '© 2024 Your Store. All rights reserved.',
    },
  };
}

// Section Registry for PageBuilder
export const sectionRegistry: Record<SectionType, { 
  name: string; 
  description: string; 
  icon: string;
  category: 'hero' | 'content' | 'products' | 'marketing';
}> = {
  'hero': { name: 'Hero Banner', description: 'Full-width hero with image and CTA', icon: 'Image', category: 'hero' },
  'hero-split': { name: 'Split Hero', description: 'Two-column hero layout', icon: 'Columns', category: 'hero' },
  'hero-video': { name: 'Video Hero', description: 'Hero with background video', icon: 'Play', category: 'hero' },
  'category-grid': { name: 'Category Grid', description: 'Grid of category cards', icon: 'Grid3X3', category: 'content' },
  'category-carousel': { name: 'Category Carousel', description: 'Scrolling category cards', icon: 'GalleryHorizontal', category: 'content' },
  'product-grid': { name: 'Product Grid', description: 'Grid of product cards', icon: 'LayoutGrid', category: 'products' },
  'product-carousel': { name: 'Product Carousel', description: 'Scrolling product cards', icon: 'GalleryHorizontal', category: 'products' },
  'featured-products': { name: 'Featured Products', description: 'Highlighted products section', icon: 'Star', category: 'products' },
  'banner-full': { name: 'Full Banner', description: 'Full-width promotional banner', icon: 'RectangleHorizontal', category: 'marketing' },
  'banner-split': { name: 'Split Banner', description: 'Two-column banner', icon: 'Columns', category: 'marketing' },
  'testimonials': { name: 'Testimonials', description: 'Customer reviews carousel', icon: 'MessageSquare', category: 'marketing' },
  'newsletter': { name: 'Newsletter', description: 'Email signup form', icon: 'Mail', category: 'marketing' },
  'trust-badges': { name: 'Trust Badges', description: 'Security and trust icons', icon: 'Shield', category: 'marketing' },
  'instagram-feed': { name: 'Instagram Feed', description: 'Social media gallery', icon: 'Instagram', category: 'marketing' },
  'text-block': { name: 'Text Block', description: 'Rich text content', icon: 'Type', category: 'content' },
  'image-gallery': { name: 'Image Gallery', description: 'Grid of images', icon: 'Images', category: 'content' },
  'countdown': { name: 'Countdown Timer', description: 'Sale countdown', icon: 'Timer', category: 'marketing' },
  'announcement-bar': { name: 'Announcement Bar', description: 'Top banner message', icon: 'Megaphone', category: 'marketing' },
  'brand-logos': { name: 'Brand Logos', description: 'Partner/brand logo carousel', icon: 'Images', category: 'marketing' },
  'before-after': { name: 'Before/After', description: 'Comparison slider', icon: 'Columns', category: 'content' },
  'featured-collection': { name: 'Featured Collection', description: 'Highlighted collection', icon: 'Star', category: 'products' },
  'marquee-banner': { name: 'Marquee Banner', description: 'Scrolling text banner', icon: 'Megaphone', category: 'marketing' },
};
