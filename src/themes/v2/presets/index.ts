// Theme Presets - Complete page configurations for each industry theme
// Each theme includes full homepage, collection, and product page layouts with pre-configured sections

import { V2SectionConfig, V2SectionType, createV2Section } from '@/components/storefront/v2/registry';

export type ThemePresetId = 
  | 'fashion'
  | 'electronics'
  | 'food'
  | 'beauty'
  | 'jewelry'
  | 'home'
  | 'toys';

export interface ThemePreset {
  id: ThemePresetId;
  name: string;
  description: string;
  icon: string;
  inspirations: string[];
  previewImage: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
  };
  typography: {
    displayFont: string;
    headingFont: string;
    bodyFont: string;
  };
  pages: {
    homepage: V2SectionConfig[];
    collection: V2SectionConfig[];
    product: V2SectionConfig[];
    cart: V2SectionConfig[];
    checkout: V2SectionConfig[];
  };
}

// Helper to create section with custom settings
function section(type: V2SectionType, settings: Record<string, unknown> = {}): V2SectionConfig {
  const base = createV2Section(type);
  return { ...base, settings: { ...base.settings, ...settings } };
}

// =============================================================================
// FASHION THEME - Inspired by Zara, COS, Everlane, SSENSE
// =============================================================================
export const fashionTheme: ThemePreset = {
  id: 'fashion',
  name: 'Fashion & Clothing',
  description: 'High-fashion editorial design for clothing, footwear, and accessories',
  icon: '👗',
  inspirations: ['Zara', 'COS', 'Everlane', 'SSENSE'],
  previewImage: 'https://images.unsplash.com/photo-1558171813-4c088753af8f?w=800',
  colors: {
    primary: '#1a1a1a',
    secondary: '#f5f5f0',
    accent: '#c9a96e',
    background: '#ffffff',
  },
  typography: {
    displayFont: 'Playfair Display, serif',
    headingFont: 'Helvetica Neue, sans-serif',
    bodyFont: 'Helvetica Neue, sans-serif',
  },
  pages: {
    homepage: [
      section('v2-top-bar', { 
        announcements: [{ id: '1', text: '✨ Free shipping on orders over $150' }],
        autoRotate: true 
      }),
      section('v2-header', { 
        isSticky: true, 
        isTransparent: true,
        showSearch: true,
        showWishlist: true 
      }),
      section('v2-hero-fullscreen', {
        title: 'New Season',
        subtitle: 'Spring/Summer 2025',
        description: 'Discover the latest collection featuring timeless elegance',
        backgroundType: 'image',
        backgroundImage: 'https://images.unsplash.com/photo-1558171813-4c088753af8f?w=1920',
        backgroundOverlay: 'dark',
        contentAlignment: 'center',
        height: 'full',
        primaryCtaText: 'Shop Collection',
        primaryCtaLink: '/collections/new',
        secondaryCtaText: 'View Lookbook',
        secondaryCtaLink: '/lookbook',
      }),
      section('v2-category-grid', {
        title: 'Shop by Category',
        subtitle: '',
        columns: 4,
        layout: 'portrait',
        overlayStyle: 'gradient',
      }),
      section('v2-featured-collection', {
        title: 'Editor\'s Picks',
        subtitle: 'Curated selection of the season',
        badge: 'Trending',
        columns: 4,
        limit: 8,
        ctaText: 'View All',
        ctaLink: '/products',
      }),
      section('v2-promo-banner', {
        title: 'Summer Sale',
        subtitle: 'Up to 50% off selected styles',
        ctaText: 'Shop Sale',
        ctaLink: '/sale',
        layout: 'fullwidth',
        size: 'large',
      }),
      section('v2-product-carousel', {
        title: 'Best Sellers',
        subtitle: 'Our most loved pieces',
        slidesToShow: 4,
        showArrows: true,
        autoPlay: false,
      }),
      section('v2-text-block', {
        heading: 'Our Philosophy',
        subheading: 'Sustainable Fashion',
        content: '<p>We believe in creating timeless pieces that transcend seasons. Every garment is thoughtfully designed with sustainability at its core.</p>',
        alignment: 'center',
        maxWidth: 'md',
        ctaText: 'Learn More',
        ctaLink: '/about',
      }),
      section('v2-newsletter', {
        title: 'Join the Club',
        subtitle: 'Subscribe for exclusive access to new arrivals and member-only offers',
        buttonText: 'Subscribe',
        backgroundColor: 'muted',
        layout: 'centered',
      }),
      section('v2-footer', {
        showNewsletter: false,
        showPaymentIcons: true,
        showTrustBadges: true,
      }),
    ],
    collection: [
      section('v2-header', { isSticky: true }),
      section('v2-breadcrumbs', {}),
      section('v2-promo-banner', {
        title: 'Collection Name',
        subtitle: '124 Products',
        layout: 'minimal',
        size: 'small',
      }),
      section('v2-product-grid', {
        columns: 4,
        limit: 16,
        showFilters: true,
      }),
      section('v2-footer', {}),
    ],
    product: [
      section('v2-header', { isSticky: true }),
      section('v2-breadcrumbs', {}),
      section('v2-product-carousel', {
        title: 'Complete the Look',
        subtitle: 'Style it with',
        slidesToShow: 4,
      }),
      section('v2-testimonials', {
        title: 'Customer Reviews',
        layout: 'grid',
        showRating: true,
      }),
      section('v2-footer', {}),
    ],
    cart: [
      section('v2-header', { isSticky: true }),
      section('v2-product-carousel', {
        title: 'You Might Also Like',
        slidesToShow: 4,
      }),
      section('v2-footer', {}),
    ],
    checkout: [
      section('v2-header', { isSticky: false, showSearch: false, showWishlist: false }),
    ],
  },
};

// =============================================================================
// ELECTRONICS THEME - Inspired by Apple, Samsung, Best Buy, B&H
// =============================================================================
export const electronicsTheme: ThemePreset = {
  id: 'electronics',
  name: 'Electronics & Tech',
  description: 'Modern, sleek design for gadgets, computers, and tech products',
  icon: '📱',
  inspirations: ['Apple', 'Samsung', 'Best Buy', 'B&H Photo'],
  previewImage: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=800',
  colors: {
    primary: '#0071e3',
    secondary: '#f5f5f7',
    accent: '#00d1b2',
    background: '#ffffff',
  },
  typography: {
    displayFont: 'SF Pro Display, system-ui, sans-serif',
    headingFont: 'SF Pro Display, system-ui, sans-serif',
    bodyFont: 'SF Pro Text, system-ui, sans-serif',
  },
  pages: {
    homepage: [
      section('v2-top-bar', { 
        announcements: [
          { id: '1', text: '🚀 Free 2-day shipping on all orders' },
          { id: '2', text: '💳 0% APR financing available' },
        ],
        autoRotate: true,
        showPhone: true,
        phoneNumber: '1-800-TECH-HELP',
      }),
      section('v2-header', { 
        isSticky: true, 
        showSearch: true,
        showWishlist: true,
      }),
      section('v2-hero-carousel', {
        slides: [
          { 
            id: '1', 
            title: 'MacBook Pro M4',
            subtitle: 'The ultimate pro notebook',
            image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=1920',
            cta: { text: 'Learn More', href: '/products/macbook-pro' }
          },
          { 
            id: '2', 
            title: 'Galaxy S25 Ultra',
            subtitle: 'AI is here',
            image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=1920',
            cta: { text: 'Pre-Order', href: '/products/galaxy-s25' }
          },
        ],
        autoPlay: true,
        interval: 6000,
        showArrows: true,
        showDots: true,
        height: 'large',
      }),
      section('v2-category-carousel', {
        title: 'Shop by Category',
        style: 'card',
        itemsToShow: 6,
      }),
      section('v2-flash-deals', {
        title: '⚡ Flash Deals',
        subtitle: 'Limited time offers - hurry!',
        layout: 'grid',
        backgroundColor: 'dark',
      }),
      section('v2-featured-collection', {
        title: 'New Arrivals',
        subtitle: 'Just dropped this week',
        badge: 'New',
        columns: 4,
        limit: 8,
      }),
      section('v2-promo-banner', {
        title: 'Trade-In Program',
        subtitle: 'Get up to $500 credit for your old device',
        ctaText: 'Get Estimate',
        ctaLink: '/trade-in',
        layout: 'split',
        size: 'medium',
      }),
      section('v2-product-carousel', {
        title: 'Best Sellers',
        subtitle: 'Top rated by customers',
        slidesToShow: 5,
        showArrows: true,
      }),
      section('v2-trust-badges', {
        title: 'Why Shop With Us',
        layout: 'horizontal',
        columns: 4,
        showDescriptions: true,
      }),
      section('v2-newsletter', {
        title: 'Stay Updated',
        subtitle: 'Get notified about new products and exclusive deals',
        buttonText: 'Sign Up',
        layout: 'inline',
      }),
      section('v2-footer', {
        showPaymentIcons: true,
        showTrustBadges: true,
      }),
    ],
    collection: [
      section('v2-header', { isSticky: true }),
      section('v2-breadcrumbs', {}),
      section('v2-product-grid', {
        columns: 4,
        limit: 20,
        showFilters: true,
      }),
      section('v2-footer', {}),
    ],
    product: [
      section('v2-header', { isSticky: true }),
      section('v2-breadcrumbs', {}),
      section('v2-product-carousel', {
        title: 'Frequently Bought Together',
        slidesToShow: 4,
      }),
      section('v2-testimonials', {
        title: 'Customer Reviews',
        layout: 'list',
        showRating: true,
      }),
      section('v2-footer', {}),
    ],
    cart: [
      section('v2-header', { isSticky: true }),
      section('v2-product-carousel', {
        title: 'Accessories You Might Need',
        slidesToShow: 4,
      }),
      section('v2-footer', {}),
    ],
    checkout: [
      section('v2-header', { isSticky: false, showSearch: false }),
    ],
  },
};

// =============================================================================
// FOOD THEME - Inspired by Whole Foods, Eataly, HelloFresh, Goldbelly
// =============================================================================
export const foodTheme: ThemePreset = {
  id: 'food',
  name: 'Food & Beverages',
  description: 'Warm, appetizing design for food, drinks, and gourmet products',
  icon: '🍕',
  inspirations: ['Whole Foods', 'Eataly', 'HelloFresh', 'Goldbelly'],
  previewImage: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800',
  colors: {
    primary: '#2d5016',
    secondary: '#fef7ed',
    accent: '#e85d04',
    background: '#fffdf8',
  },
  typography: {
    displayFont: 'Playfair Display, Georgia, serif',
    headingFont: 'Lora, Georgia, serif',
    bodyFont: 'Source Sans Pro, sans-serif',
  },
  pages: {
    homepage: [
      section('v2-top-bar', { 
        announcements: [
          { id: '1', text: '🌿 Fresh ingredients delivered to your door' },
          { id: '2', text: '🚚 Free delivery on orders over $75' },
        ],
        autoRotate: true,
      }),
      section('v2-header', { 
        isSticky: true,
        showSearch: true,
      }),
      section('v2-hero-split', {
        title: 'Farm Fresh Goodness',
        subtitle: 'From Our Kitchen to Yours',
        description: 'Discover artisanal products crafted with love and the finest ingredients',
        image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800',
        imagePosition: 'right',
        primaryCtaText: 'Shop Now',
        primaryCtaLink: '/products',
        features: ['Organic Certified', 'Locally Sourced', 'Same-Day Delivery'],
      }),
      section('v2-category-grid', {
        title: 'Browse Categories',
        subtitle: 'What are you craving today?',
        columns: 4,
        layout: 'square',
        overlayStyle: 'gradient',
      }),
      section('v2-flash-deals', {
        title: '🔥 Today\'s Specials',
        subtitle: 'Fresh deals updated daily',
        layout: 'carousel',
        backgroundColor: 'warm',
      }),
      section('v2-featured-collection', {
        title: 'Staff Picks',
        subtitle: 'Our team\'s favorite finds',
        columns: 4,
        limit: 8,
      }),
      section('v2-text-block', {
        heading: 'Our Story',
        subheading: 'Family Recipe Since 1952',
        content: '<p>Three generations of passion for great food. We source the finest ingredients and craft products that bring families together around the table.</p>',
        alignment: 'center',
        maxWidth: 'md',
      }),
      section('v2-testimonials', {
        title: 'Happy Customers',
        subtitle: 'What people are saying',
        layout: 'carousel',
        showRating: true,
        showAvatar: true,
        autoplay: true,
      }),
      section('v2-newsletter', {
        title: 'Get Recipes & Deals',
        subtitle: 'Weekly inspiration delivered to your inbox',
        buttonText: 'Subscribe',
        backgroundColor: 'accent',
      }),
      section('v2-footer', {
        showPaymentIcons: true,
      }),
    ],
    collection: [
      section('v2-header', { isSticky: true }),
      section('v2-breadcrumbs', {}),
      section('v2-product-grid', {
        columns: 4,
        limit: 16,
      }),
      section('v2-footer', {}),
    ],
    product: [
      section('v2-header', { isSticky: true }),
      section('v2-breadcrumbs', {}),
      section('v2-product-carousel', {
        title: 'Pairs Well With',
        slidesToShow: 4,
      }),
      section('v2-footer', {}),
    ],
    cart: [
      section('v2-header', { isSticky: true }),
      section('v2-footer', {}),
    ],
    checkout: [
      section('v2-header', { isSticky: false, showSearch: false }),
    ],
  },
};

// =============================================================================
// BEAUTY THEME - Inspired by Sephora, Glossier, Charlotte Tilbury, Fenty
// =============================================================================
export const beautyTheme: ThemePreset = {
  id: 'beauty',
  name: 'Health & Beauty',
  description: 'Elegant, luxurious design for cosmetics, skincare, and wellness',
  icon: '💄',
  inspirations: ['Sephora', 'Glossier', 'Charlotte Tilbury', 'Fenty Beauty'],
  previewImage: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800',
  colors: {
    primary: '#2c1810',
    secondary: '#fdf8f5',
    accent: '#d4a5a5',
    background: '#fffafa',
  },
  typography: {
    displayFont: 'Cormorant Garamond, Georgia, serif',
    headingFont: 'Montserrat, sans-serif',
    bodyFont: 'Montserrat, sans-serif',
  },
  pages: {
    homepage: [
      section('v2-top-bar', { 
        announcements: [
          { id: '1', text: '✨ Free samples with every order' },
          { id: '2', text: '💝 Earn points with Beauty Rewards' },
        ],
        autoRotate: true,
      }),
      section('v2-header', { 
        isSticky: true,
        isTransparent: true,
        showSearch: true,
        showWishlist: true,
      }),
      section('v2-hero-fullscreen', {
        title: 'Glow Different',
        subtitle: 'New Radiance Collection',
        description: 'Unlock your natural radiance with our breakthrough skincare line',
        backgroundImage: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1920',
        backgroundOverlay: 'light',
        contentAlignment: 'left',
        height: 'large',
        primaryCtaText: 'Shop Now',
        primaryCtaLink: '/collections/radiance',
      }),
      section('v2-category-carousel', {
        title: 'Shop by Category',
        style: 'circle',
        itemsToShow: 6,
      }),
      section('v2-featured-collection', {
        title: 'Best Sellers',
        subtitle: 'Cult favorites loved by millions',
        badge: 'Top Rated',
        columns: 4,
        limit: 8,
      }),
      section('v2-promo-banner', {
        title: 'Beauty Insider Sale',
        subtitle: '20% off for members',
        ctaText: 'Join Free',
        ctaLink: '/rewards',
        layout: 'gradient',
        size: 'medium',
      }),
      section('v2-product-carousel', {
        title: 'New Arrivals',
        subtitle: 'Fresh drops this week',
        slidesToShow: 4,
        showArrows: true,
      }),
      section('v2-video-embed', {
        title: 'Tutorial',
        subtitle: 'Learn from the pros',
        videoUrl: 'https://www.youtube.com/watch?v=example',
        aspectRatio: '16:9',
        layout: 'contained',
      }),
      section('v2-testimonials', {
        title: 'Real Results',
        subtitle: 'Before & After',
        layout: 'grid',
        showRating: true,
        showAvatar: true,
      }),
      section('v2-trust-badges', {
        title: 'Our Promise',
        layout: 'grid',
        columns: 4,
      }),
      section('v2-newsletter', {
        title: 'Join the Glow Club',
        subtitle: 'Get 15% off your first order',
        buttonText: 'Get My 15%',
        backgroundColor: 'accent',
      }),
      section('v2-footer', {
        showPaymentIcons: true,
        showTrustBadges: true,
      }),
    ],
    collection: [
      section('v2-header', { isSticky: true }),
      section('v2-breadcrumbs', {}),
      section('v2-product-grid', {
        columns: 4,
        limit: 16,
      }),
      section('v2-footer', {}),
    ],
    product: [
      section('v2-header', { isSticky: true }),
      section('v2-breadcrumbs', {}),
      section('v2-product-carousel', {
        title: 'Complete Your Routine',
        slidesToShow: 4,
      }),
      section('v2-testimonials', {
        title: 'Reviews',
        layout: 'list',
        showRating: true,
      }),
      section('v2-footer', {}),
    ],
    cart: [
      section('v2-header', { isSticky: true }),
      section('v2-product-carousel', {
        title: 'Add to Your Bag',
        slidesToShow: 4,
      }),
      section('v2-footer', {}),
    ],
    checkout: [
      section('v2-header', { isSticky: false, showSearch: false }),
    ],
  },
};

// =============================================================================
// JEWELRY THEME - Inspired by Tiffany, Cartier, Mejuri, Blue Nile
// =============================================================================
export const jewelryTheme: ThemePreset = {
  id: 'jewelry',
  name: 'Jewelry & Watches',
  description: 'Luxurious, elegant design for fine jewelry and timepieces',
  icon: '💎',
  inspirations: ['Tiffany & Co.', 'Cartier', 'Mejuri', 'Blue Nile'],
  previewImage: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800',
  colors: {
    primary: '#1a1a1a',
    secondary: '#f8f6f3',
    accent: '#c9a96e',
    background: '#fefefe',
  },
  typography: {
    displayFont: 'Playfair Display, Georgia, serif',
    headingFont: 'Didot, Georgia, serif',
    bodyFont: 'Lato, sans-serif',
  },
  pages: {
    homepage: [
      section('v2-top-bar', { 
        announcements: [
          { id: '1', text: '💎 Complimentary gift wrapping on all orders' },
          { id: '2', text: '✨ Free shipping & returns' },
        ],
        autoRotate: true,
      }),
      section('v2-header', { 
        isSticky: true,
        isTransparent: true,
        showWishlist: true,
      }),
      section('v2-hero-fullscreen', {
        title: 'Timeless Elegance',
        subtitle: 'Fine Jewelry Collection',
        description: 'Crafted with precision, designed for eternity',
        backgroundImage: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1920',
        backgroundOverlay: 'dark',
        contentAlignment: 'center',
        height: 'full',
        primaryCtaText: 'Explore Collection',
        primaryCtaLink: '/collections/all',
      }),
      section('v2-category-grid', {
        title: 'Shop by Category',
        columns: 4,
        layout: 'square',
        overlayStyle: 'gradient',
      }),
      section('v2-featured-collection', {
        title: 'Signature Pieces',
        subtitle: 'Handcrafted masterpieces',
        badge: 'Exclusive',
        columns: 3,
        limit: 6,
      }),
      section('v2-promo-banner', {
        title: 'Engagement Collection',
        subtitle: 'Begin your forever',
        ctaText: 'View Rings',
        ctaLink: '/collections/engagement',
        layout: 'elegant',
        size: 'large',
      }),
      section('v2-product-carousel', {
        title: 'New Arrivals',
        subtitle: 'Latest additions to our collection',
        slidesToShow: 4,
      }),
      section('v2-text-block', {
        heading: 'Our Legacy',
        subheading: 'Since 1847',
        content: '<p>For over a century, we have been creating pieces that celebrate life\'s most precious moments. Each design tells a story of love, craftsmanship, and enduring beauty.</p>',
        alignment: 'center',
        maxWidth: 'md',
      }),
      section('v2-trust-badges', {
        title: 'The Promise',
        layout: 'elegant',
        columns: 4,
      }),
      section('v2-newsletter', {
        title: 'Join Our World',
        subtitle: 'Be the first to discover new collections',
        buttonText: 'Subscribe',
        backgroundColor: 'dark',
      }),
      section('v2-footer', {
        showPaymentIcons: true,
        showTrustBadges: true,
      }),
    ],
    collection: [
      section('v2-header', { isSticky: true }),
      section('v2-breadcrumbs', {}),
      section('v2-product-grid', {
        columns: 3,
        limit: 12,
      }),
      section('v2-footer', {}),
    ],
    product: [
      section('v2-header', { isSticky: true }),
      section('v2-breadcrumbs', {}),
      section('v2-product-carousel', {
        title: 'You May Also Love',
        slidesToShow: 4,
      }),
      section('v2-footer', {}),
    ],
    cart: [
      section('v2-header', { isSticky: true }),
      section('v2-footer', {}),
    ],
    checkout: [
      section('v2-header', { isSticky: false, showSearch: false }),
    ],
  },
};

// =============================================================================
// HOME & GARDEN THEME - Inspired by West Elm, CB2, Pottery Barn, Wayfair
// =============================================================================
export const homeTheme: ThemePreset = {
  id: 'home',
  name: 'Home & Garden',
  description: 'Warm, inviting design for furniture, decor, and outdoor living',
  icon: '🏡',
  inspirations: ['West Elm', 'CB2', 'Pottery Barn', 'Wayfair'],
  previewImage: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800',
  colors: {
    primary: '#4a5d23',
    secondary: '#f5f2ec',
    accent: '#c17f59',
    background: '#fdfcfa',
  },
  typography: {
    displayFont: 'Libre Baskerville, Georgia, serif',
    headingFont: 'Josefin Sans, sans-serif',
    bodyFont: 'Open Sans, sans-serif',
  },
  pages: {
    homepage: [
      section('v2-top-bar', { 
        announcements: [
          { id: '1', text: '🛋️ Free in-home delivery on orders over $999' },
          { id: '2', text: '🪴 Design consultations now available' },
        ],
        autoRotate: true,
      }),
      section('v2-header', { 
        isSticky: true,
        showSearch: true,
        showWishlist: true,
      }),
      section('v2-hero-carousel', {
        slides: [
          { 
            id: '1', 
            title: 'Spring Collection',
            subtitle: 'Refresh your space',
            image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1920',
            cta: { text: 'Shop Now', href: '/collections/spring' }
          },
          { 
            id: '2', 
            title: 'Outdoor Living',
            subtitle: 'Create your oasis',
            image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1920',
            cta: { text: 'Explore', href: '/collections/outdoor' }
          },
        ],
        autoPlay: true,
        interval: 7000,
        height: 'large',
      }),
      section('v2-category-grid', {
        title: 'Shop by Room',
        subtitle: 'Find your perfect pieces',
        columns: 4,
        layout: 'landscape',
        overlayStyle: 'gradient',
      }),
      section('v2-featured-collection', {
        title: 'New Arrivals',
        subtitle: 'Fresh designs for your home',
        columns: 4,
        limit: 8,
      }),
      section('v2-promo-banner', {
        title: 'Sale Event',
        subtitle: 'Up to 30% off select furniture',
        ctaText: 'Shop Sale',
        ctaLink: '/sale',
        layout: 'split',
        size: 'medium',
      }),
      section('v2-product-carousel', {
        title: 'Best Sellers',
        subtitle: 'Customer favorites',
        slidesToShow: 4,
        showArrows: true,
      }),
      section('v2-image-gallery', {
        title: '#MyHomeStyle',
        layout: 'masonry',
        columns: 4,
      }),
      section('v2-testimonials', {
        title: 'Happy Homes',
        layout: 'carousel',
        showRating: true,
        showAvatar: true,
      }),
      section('v2-newsletter', {
        title: 'Design Inspiration',
        subtitle: 'Get ideas, tips, and exclusive offers',
        buttonText: 'Subscribe',
        backgroundColor: 'muted',
      }),
      section('v2-footer', {
        showPaymentIcons: true,
      }),
    ],
    collection: [
      section('v2-header', { isSticky: true }),
      section('v2-breadcrumbs', {}),
      section('v2-product-grid', {
        columns: 4,
        limit: 16,
      }),
      section('v2-footer', {}),
    ],
    product: [
      section('v2-header', { isSticky: true }),
      section('v2-breadcrumbs', {}),
      section('v2-product-carousel', {
        title: 'Complete the Look',
        slidesToShow: 4,
      }),
      section('v2-testimonials', {
        title: 'Reviews',
        layout: 'list',
        showRating: true,
      }),
      section('v2-footer', {}),
    ],
    cart: [
      section('v2-header', { isSticky: true }),
      section('v2-product-carousel', {
        title: 'Finishing Touches',
        slidesToShow: 4,
      }),
      section('v2-footer', {}),
    ],
    checkout: [
      section('v2-header', { isSticky: false, showSearch: false }),
    ],
  },
};

// =============================================================================
// TOYS THEME - Inspired by LEGO, Disney Store, FAO Schwarz, Build-A-Bear
// =============================================================================
export const toysTheme: ThemePreset = {
  id: 'toys',
  name: 'Toys & Baby',
  description: 'Playful, colorful design for toys, games, and baby products',
  icon: '🧸',
  inspirations: ['LEGO', 'Disney Store', 'FAO Schwarz', 'Build-A-Bear'],
  previewImage: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=800',
  colors: {
    primary: '#e63946',
    secondary: '#f8f9fa',
    accent: '#ffd166',
    background: '#ffffff',
  },
  typography: {
    displayFont: 'Fredoka One, cursive',
    headingFont: 'Nunito, sans-serif',
    bodyFont: 'Nunito, sans-serif',
  },
  pages: {
    homepage: [
      section('v2-top-bar', { 
        announcements: [
          { id: '1', text: '🎁 Free gift wrapping available!' },
          { id: '2', text: '🚀 Fast shipping on all orders' },
        ],
        autoRotate: true,
      }),
      section('v2-header', { 
        isSticky: true,
        showSearch: true,
        showWishlist: true,
      }),
      section('v2-hero-carousel', {
        slides: [
          { 
            id: '1', 
            title: 'Spark Imagination',
            subtitle: 'New arrivals for little adventurers',
            image: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=1920',
            cta: { text: 'Shop Now', href: '/products' }
          },
          { 
            id: '2', 
            title: 'Birthday Party Central',
            subtitle: 'Everything you need to celebrate',
            image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=1920',
            cta: { text: 'Shop Gifts', href: '/gifts' }
          },
        ],
        autoPlay: true,
        interval: 5000,
        height: 'large',
      }),
      section('v2-category-carousel', {
        title: 'Shop by Age',
        style: 'pill',
        itemsToShow: 6,
      }),
      section('v2-flash-deals', {
        title: '🌟 Today\'s Hot Deals',
        subtitle: 'Limited time savings',
        layout: 'grid',
        backgroundColor: 'fun',
      }),
      section('v2-featured-collection', {
        title: 'Top Picks',
        subtitle: 'Customer favorites',
        badge: 'Popular',
        columns: 4,
        limit: 8,
      }),
      section('v2-category-grid', {
        title: 'Shop by Category',
        columns: 4,
        layout: 'square',
        overlayStyle: 'solid',
      }),
      section('v2-product-carousel', {
        title: 'New Arrivals',
        subtitle: 'Just landed',
        slidesToShow: 5,
        showArrows: true,
      }),
      section('v2-promo-banner', {
        title: 'Join the Fun Club',
        subtitle: 'Earn points & exclusive rewards',
        ctaText: 'Sign Up Free',
        ctaLink: '/rewards',
        layout: 'colorful',
        size: 'medium',
      }),
      section('v2-testimonials', {
        title: 'Happy Families',
        layout: 'carousel',
        showRating: true,
        showAvatar: true,
        autoplay: true,
      }),
      section('v2-trust-badges', {
        title: 'Why Parents Love Us',
        layout: 'horizontal',
        columns: 4,
      }),
      section('v2-newsletter', {
        title: 'Get the Inside Scoop',
        subtitle: 'New toys, deals & birthday reminders',
        buttonText: 'Join the Fun',
        backgroundColor: 'primary',
      }),
      section('v2-footer', {
        showPaymentIcons: true,
        showTrustBadges: true,
      }),
    ],
    collection: [
      section('v2-header', { isSticky: true }),
      section('v2-breadcrumbs', {}),
      section('v2-product-grid', {
        columns: 4,
        limit: 16,
      }),
      section('v2-footer', {}),
    ],
    product: [
      section('v2-header', { isSticky: true }),
      section('v2-breadcrumbs', {}),
      section('v2-product-carousel', {
        title: 'You Might Also Like',
        slidesToShow: 5,
      }),
      section('v2-testimonials', {
        title: 'Reviews from Parents',
        layout: 'list',
        showRating: true,
      }),
      section('v2-footer', {}),
    ],
    cart: [
      section('v2-header', { isSticky: true }),
      section('v2-product-carousel', {
        title: 'Don\'t Forget',
        slidesToShow: 5,
      }),
      section('v2-footer', {}),
    ],
    checkout: [
      section('v2-header', { isSticky: false, showSearch: false }),
    ],
  },
};

// All themes registry
export const themePresets: Record<ThemePresetId, ThemePreset> = {
  fashion: fashionTheme,
  electronics: electronicsTheme,
  food: foodTheme,
  beauty: beautyTheme,
  jewelry: jewelryTheme,
  home: homeTheme,
  toys: toysTheme,
};

// Get all themes as array
export const getAllThemePresets = (): ThemePreset[] => Object.values(themePresets);

// Get theme by ID
export const getThemePreset = (id: ThemePresetId): ThemePreset | undefined => themePresets[id];
