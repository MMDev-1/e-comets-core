// Page Builder types and utilities
export type SectionType = 
  | 'hero'
  | 'featured-products'
  | 'product-carousel'
  | 'category-carousel'
  | 'promo-banner'
  | 'promo-banners-grid'
  | 'sub-banner'
  | 'info-bar'
  | 'marquee-banner'
  | 'category-grid'
  | 'product-grid'
  | 'flash-deals'
  | 'testimonials'
  | 'newsletter'
  | 'trust-badges'
  | 'image-gallery'
  | 'video-embed'
  | 'countdown-timer'
  | 'custom-html'
  | 'instagram-feed'
  | 'related-products'
  | 'upsells';

export interface SectionSettings {
  [key: string]: string | number | boolean | string[];
  // Animation settings
  animation?: 'fade-up' | 'fade-in' | 'slide-left' | 'slide-right' | 'scale' | 'none';
}

export interface PageSection {
  id: string;
  type: SectionType;
  enabled: boolean;
  settings: SectionSettings;
  order: number;
}

export interface PageLayout {
  sections: PageSection[];
  lastUpdated?: string;
}

export const sectionLabels: Record<SectionType, string> = {
  'hero': 'Hero Banner',
  'featured-products': 'Featured Products',
  'product-carousel': 'Product Carousel',
  'category-carousel': 'Category Carousel',
  'promo-banner': 'Promotional Banner',
  'promo-banners-grid': 'Promo Banners Grid',
  'sub-banner': 'Info Bar',
  'info-bar': 'Info Bar',
  'marquee-banner': 'Marquee Banner',
  'category-grid': 'Category Grid',
  'product-grid': 'All Products',
  'flash-deals': 'Flash Deals Timer',
  'testimonials': 'Customer Reviews',
  'newsletter': 'Newsletter Signup',
  'trust-badges': 'Trust Badges',
  'image-gallery': 'Image Gallery',
  'video-embed': 'Video Embed',
  'countdown-timer': 'Countdown Timer',
  'custom-html': 'Custom HTML',
  'instagram-feed': 'Instagram Feed',
  'related-products': 'Related Products',
  'upsells': 'Upsells',
};

export const sectionIcons: Record<SectionType, string> = {
  'hero': '🎯',
  'featured-products': '⭐',
  'product-carousel': '🎠',
  'category-carousel': '📁',
  'promo-banner': '📢',
  'promo-banners-grid': '🎴',
  'sub-banner': '🏷️',
  'info-bar': '🏷️',
  'marquee-banner': '📜',
  'category-grid': '📦',
  'product-grid': '🛍️',
  'flash-deals': '⚡',
  'testimonials': '💬',
  'newsletter': '📧',
  'trust-badges': '🛡️',
  'image-gallery': '🖼️',
  'video-embed': '🎬',
  'countdown-timer': '⏰',
  'custom-html': '💻',
  'instagram-feed': '📸',
  'related-products': '🔗',
  'upsells': '📈',
};

export function getSectionLabel(type: SectionType): string {
  return sectionLabels[type] || type;
}

export function getSectionIcon(type: SectionType): string {
  return sectionIcons[type] || '📦';
}

export const defaultSections: Record<SectionType, Omit<PageSection, 'id' | 'order'>> = {
  'hero': {
    type: 'hero',
    enabled: true,
    settings: {
      showBanner: true,
      showSearch: true,
      layout: 'centered',
      height: 'large',
      overlayOpacity: 60,
    },
  },
  'featured-products': {
    type: 'featured-products',
    enabled: true,
    settings: {
      title: 'Featured Products',
      subtitle: 'Our handpicked favorites',
      columns: 4,
      showAddToCart: true,
      limit: 8,
    },
  },
  'product-carousel': {
    type: 'product-carousel',
    enabled: false,
    settings: {
      title: 'Trending Now',
      subtitle: 'See what everyone is buying',
      autoPlay: true,
      showDots: true,
    },
  },
  'category-carousel': {
    type: 'category-carousel',
    enabled: false,
    settings: {
      title: 'Shop by Category',
      showImages: true,
      style: 'cards',
    },
  },
  'promo-banner': {
    type: 'promo-banner',
    enabled: false,
    settings: {
      headline: 'Special Offer',
      subheadline: 'Limited time only',
      ctaText: 'Shop Now',
      backgroundColor: 'primary',
      textAlign: 'center',
    },
  },
  'sub-banner': {
    type: 'sub-banner',
    enabled: false,
    settings: {
      items: ['Free Shipping Over $50', '30-Day Returns', '24/7 Support'],
      style: 'scrolling',
    },
  },
  'category-grid': {
    type: 'category-grid',
    enabled: true,
    settings: {
      title: 'Shop by Category',
      columns: 3,
      showImages: true,
      style: 'overlay',
    },
  },
  'product-grid': {
    type: 'product-grid',
    enabled: true,
    settings: {
      title: 'All Products',
      columns: 4,
      showFilters: true,
      showSort: true,
      perPage: 12,
    },
  },
  'testimonials': {
    type: 'testimonials',
    enabled: true,
    settings: {
      title: 'What Customers Say',
      autoPlay: true,
      showRating: true,
      layout: 'carousel',
    },
  },
  'newsletter': {
    type: 'newsletter',
    enabled: true,
    settings: {
      title: 'Stay Updated',
      subtitle: 'Subscribe for exclusive offers and updates',
      buttonText: 'Subscribe',
      style: 'minimal',
    },
  },
  'trust-badges': {
    type: 'trust-badges',
    enabled: false,
    settings: {
      badges: ['Secure Checkout', 'Free Returns', 'Fast Shipping', 'Quality Guarantee'],
      style: 'icons',
    },
  },
  'image-gallery': {
    type: 'image-gallery',
    enabled: false,
    settings: {
      title: 'Gallery',
      columns: 4,
      aspectRatio: 'square',
    },
  },
  'video-embed': {
    type: 'video-embed',
    enabled: false,
    settings: {
      title: 'Featured Video',
      videoUrl: '',
      autoPlay: false,
      muted: true,
      aspectRatio: '16:9',
    },
  },
  'countdown-timer': {
    type: 'countdown-timer',
    enabled: false,
    settings: {
      title: 'Limited Time Offer',
      subtitle: 'Hurry up! Sale ends soon',
      endDate: '',
      ctaText: 'Shop Now',
      ctaUrl: '',
      backgroundColor: '#000000',
      textColor: '#ffffff',
    },
  },
  'custom-html': {
    type: 'custom-html',
    enabled: false,
    settings: {
      htmlContent: '<div class="p-8 text-center"><h2>Custom Content</h2><p>Add your own HTML here</p></div>',
    },
  },
  'flash-deals': {
    type: 'flash-deals',
    enabled: false,
    settings: {
      title: 'Flash Deals',
      subtitle: 'Limited-time offers — shop fast!',
      endDate: '',
      ctaText: 'Shop Now',
    },
  },
  'marquee-banner': {
    type: 'marquee-banner',
    enabled: false,
    settings: {
      text: 'Since 1995 • High Quality Certified • Free Shipping on Orders Over $100',
      speed: 30,
    },
  },
  'promo-banners-grid': {
    type: 'promo-banners-grid',
    enabled: false,
    settings: {
      columns: 3,
    },
  },
  'instagram-feed': {
    type: 'instagram-feed',
    enabled: false,
    settings: {
      title: 'Our Instagram',
      subtitle: 'Follow us for the latest updates',
      username: '@yourstore',
    },
  },
  'info-bar': {
    type: 'info-bar',
    enabled: false,
    settings: {
      items: ['Free Shipping Over $50', '30-Day Returns', '24/7 Support'],
      style: 'scrolling',
    },
  },
  'related-products': {
    type: 'related-products',
    enabled: true,
    settings: {
      title: 'Related Products',
      limit: 4,
      columns: 4,
    },
  },
  'upsells': {
    type: 'upsells',
    enabled: false,
    settings: {
      title: 'You May Also Like',
      limit: 4,
      columns: 4,
    },
  },
};

export function createDefaultLayout(themeId: string): PageLayout {
  // Default: Only hero banner enabled - merchant controls everything else
  const sections: PageSection[] = [
    {
      id: `hero-${Date.now()}-0`,
      type: 'hero',
      enabled: true,
      settings: {
        showBanner: true,
        layout: 'centered',
        height: 'large',
        overlayOpacity: 60,
      },
      order: 0,
    },
  ];

  return { sections };
}

// AI content generation section types
export type AIContentType = 
  | 'product-carousel'
  | 'banner'
  | 'sub-banner'
  | 'testimonials'
  | 'newsletter'
  | 'category-carousel'
  | 'headline'
  | 'tagline';

export interface AIGeneratedContent {
  type: AIContentType;
  content: Record<string, unknown>;
}