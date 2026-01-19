// V2 Live Preview - Renders V2 sections based on page builder config
import React from 'react';
import { motion } from 'framer-motion';
import { v2SectionRegistry, V2SectionConfig, V2SectionType } from '@/components/storefront/v2/registry';
import { cn } from '@/lib/utils';

// Import all V2 components
import {
  V2Header,
  V2PremiumHeader,
  V2Footer,
  V2TopBar,
  V2MarqueeBar,
  V2HeroFullscreen,
  V2HeroSplit,
  V2HeroCarousel,
  V2ProductGrid,
  V2ProductCarousel,
  V2CategoryGrid,
  V2CategoryCarousel,
  V2TextBlock,
  V2ImageGallery,
  V2VideoEmbed,
  V2Testimonials,
  V2Newsletter,
  V2TrustBadges,
  V2PromoBanner,
  V2FlashDeals,
  V2FeaturedCollection,
  V2Breadcrumbs,
  V2PremiumProductCard,
} from '@/components/storefront/v2';

// Import industry-specific sections
import { V2LookbookGrid } from '@/components/storefront/v2/sections/V2LookbookGrid';
import { V2SizeGuide } from '@/components/storefront/v2/sections/V2SizeGuide';
import { V2SpecTable } from '@/components/storefront/v2/sections/V2SpecTable';
import { V2RecipeCard } from '@/components/storefront/v2/sections/V2RecipeCard';
import { V2BeforeAfter } from '@/components/storefront/v2/sections/V2BeforeAfter';
import { V2AgeFilter } from '@/components/storefront/v2/sections/V2AgeFilter';
import { V2JewelryShowcase } from '@/components/storefront/v2/sections/V2JewelryShowcase';
import { V2RoomVisualizer } from '@/components/storefront/v2/sections/V2RoomVisualizer';

// Premium Product Grid wrapper component
function V2PremiumProductGridWrapper({ products, columns, title }: { products: unknown[]; columns: number; title?: string }) {
  return (
    <section className="py-16 px-4">
      <div className="container mx-auto">
        {title && (
          <h2 className="text-xl font-bold tracking-[0.15em] uppercase mb-10">{title}</h2>
        )}
        <div className={cn('grid gap-4 md:gap-6', {
          'grid-cols-2': columns === 2,
          'grid-cols-2 md:grid-cols-3': columns === 3,
          'grid-cols-2 md:grid-cols-4': columns === 4,
        })}>
          {(products as Array<{ id: string; name: string; slug: string; price: number; compareAtPrice?: number; images: string[] }>).map((product) => (
            <V2PremiumProductCard
              key={product.id}
              id={product.id}
              name={product.name}
              slug={product.slug}
              price={product.price}
              compareAtPrice={product.compareAtPrice}
              images={product.images}
              sizes={['XS', 'S', 'M', 'L']}
              isNew
            />
          ))}
        </div>
      </div>
    </section>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyComponent = React.ComponentType<any>;

// Component mapping for dynamic rendering
const componentMap: Record<V2SectionType, AnyComponent> = {
  'v2-header': V2Header,
  'v2-premium-header': V2PremiumHeader,
  'v2-footer': V2Footer,
  'v2-top-bar': V2TopBar,
  'v2-marquee-bar': V2MarqueeBar,
  'v2-hero-fullscreen': V2HeroFullscreen,
  'v2-hero-split': V2HeroSplit,
  'v2-hero-carousel': V2HeroCarousel,
  'v2-product-grid': V2ProductGrid,
  'v2-product-carousel': V2ProductCarousel,
  'v2-premium-product-grid': V2PremiumProductGridWrapper,
  'v2-category-grid': V2CategoryGrid,
  'v2-category-carousel': V2CategoryCarousel,
  'v2-text-block': V2TextBlock,
  'v2-image-gallery': V2ImageGallery,
  'v2-video-embed': V2VideoEmbed,
  'v2-testimonials': V2Testimonials,
  'v2-newsletter': V2Newsletter,
  'v2-trust-badges': V2TrustBadges,
  'v2-promo-banner': V2PromoBanner,
  'v2-flash-deals': V2FlashDeals,
  'v2-featured-collection': V2FeaturedCollection,
  'v2-breadcrumbs': V2Breadcrumbs,
  // Industry-specific sections
  'v2-lookbook-grid': V2LookbookGrid,
  'v2-size-guide': V2SizeGuide,
  'v2-spec-table': V2SpecTable,
  'v2-recipe-card': V2RecipeCard,
  'v2-before-after': V2BeforeAfter,
  'v2-age-filter': V2AgeFilter,
  'v2-jewelry-showcase': V2JewelryShowcase,
  'v2-room-visualizer': V2RoomVisualizer,
};

interface V2LivePreviewProps {
  sections: V2SectionConfig[];
  viewMode: 'desktop' | 'tablet' | 'mobile';
  selectedSectionId: string | null;
  onSelectSection: (id: string) => void;
  storeName: string;
  storeSlug: string;
}

// Sample data for preview
const sampleProducts = [
  {
    id: '1',
    name: 'Premium Wireless Headphones',
    slug: 'premium-wireless-headphones',
    price: 299.99,
    compareAtPrice: 399.99,
    images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400'],
    rating: 4.5,
    reviewCount: 128,
    inStock: true,
  },
  {
    id: '2',
    name: 'Smart Watch Series 5',
    slug: 'smart-watch-series-5',
    price: 449.99,
    images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400'],
    rating: 4.8,
    reviewCount: 256,
    inStock: true,
  },
  {
    id: '3',
    name: 'Leather Wallet',
    slug: 'leather-wallet',
    price: 79.99,
    images: ['https://images.unsplash.com/photo-1627123424574-724758594e93?w=400'],
    rating: 4.2,
    reviewCount: 89,
    inStock: true,
  },
  {
    id: '4',
    name: 'Face Serum',
    slug: 'face-serum',
    price: 65.00,
    images: ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400'],
    rating: 4.7,
    reviewCount: 342,
    inStock: true,
  },
];

const sampleCategories = [
  { id: '1', name: 'Electronics', slug: 'electronics', image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400', productCount: 156 },
  { id: '2', name: 'Fashion', slug: 'fashion', image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400', productCount: 234 },
  { id: '3', name: 'Beauty', slug: 'beauty', image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400', productCount: 89 },
  { id: '4', name: 'Home', slug: 'home', image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400', productCount: 312 },
];

const sampleTestimonials = [
  { id: '1', name: 'Sarah Johnson', avatar: '', title: 'Verified Buyer', rating: 5, content: 'Absolutely love the quality!', date: '2 days ago' },
  { id: '2', name: 'Michael Chen', avatar: '', title: 'Regular Customer', rating: 5, content: 'Best store ever!', date: '1 week ago' },
];

export function V2LivePreview({
  sections,
  viewMode,
  selectedSectionId,
  onSelectSection,
  storeName,
  storeSlug,
}: V2LivePreviewProps) {
  const containerWidth = {
    desktop: 'w-full',
    tablet: 'max-w-[768px]',
    mobile: 'max-w-[375px]',
  }[viewMode];

  const enabledSections = sections.filter((s) => s.enabled);

  // Map section config to component props
  const getSectionProps = (section: V2SectionConfig): Record<string, unknown> => {
    const { settings } = section;

    switch (section.type) {
      case 'v2-header':
        return {
          storeName: settings.storeName || storeName,
          logo: settings.logo,
          isSticky: settings.isSticky,
          isTransparent: settings.isTransparent,
          showSearch: settings.showSearch,
          showWishlist: settings.showWishlist,
          navigation: sampleCategories.slice(0, 4).map((c) => ({
            id: c.id,
            label: c.name,
            href: `/categories/${c.slug}`,
          })),
          cartCount: 2,
          wishlistCount: 3,
        };

      case 'v2-premium-header':
        return {
          storeName: settings.storeName || storeName,
          logo: settings.logo,
          navigation: sampleCategories.slice(0, 4).map((c) => ({
            id: c.id,
            label: c.name,
            href: `/categories/${c.slug}`,
          })),
          cartCount: 2,
        };

      case 'v2-marquee-bar':
        const messages = typeof settings.messages === 'string'
          ? settings.messages.split(',').map((m: string) => m.trim()).filter(Boolean)
          : settings.messages || ['Free Shipping Over $50', 'Built for Performance', 'Designed for Life'];
        return {
          messages,
          speed: settings.speed || 30,
        };

      case 'v2-premium-product-grid':
        return {
          title: settings.title,
          products: sampleProducts.slice(0, Number(settings.limit) || 8),
          columns: Number(settings.columns) || 4,
        };

      case 'v2-top-bar':
        const announcements = typeof settings.announcements === 'string'
          ? settings.announcements.split('\n').filter(Boolean).map((text, i) => ({ id: String(i), text }))
          : settings.announcements || [{ id: '1', text: '🎉 Free shipping on orders over $50!' }];
        return {
          announcements,
          autoRotate: settings.autoRotate,
          rotationInterval: settings.rotationInterval,
          showLanguageSelector: settings.showLanguageSelector,
          showCurrencySelector: settings.showCurrencySelector,
          showPhone: settings.showPhone,
          phoneNumber: settings.phoneNumber,
        };

      case 'v2-hero-fullscreen':
        return {
          title: settings.title,
          subtitle: settings.subtitle,
          description: settings.description,
          backgroundType: settings.backgroundType,
          backgroundImage: settings.backgroundImage || 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1920',
          backgroundVideo: settings.backgroundVideo,
          backgroundOverlay: settings.backgroundOverlay,
          contentAlignment: settings.contentAlignment,
          height: settings.height,
          showScrollIndicator: settings.showScrollIndicator,
          primaryCta: settings.primaryCtaText ? { text: settings.primaryCtaText, href: settings.primaryCtaLink || '/products' } : undefined,
          secondaryCta: settings.secondaryCtaText ? { text: settings.secondaryCtaText, href: settings.secondaryCtaLink || '/' } : undefined,
        };

      case 'v2-hero-split':
        return {
          title: settings.title,
          subtitle: settings.subtitle,
          description: settings.description,
          image: settings.image || 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=800',
          imagePosition: settings.imagePosition,
          primaryCta: settings.primaryCtaText ? { text: settings.primaryCtaText, href: settings.primaryCtaLink || '/products' } : undefined,
          features: typeof settings.features === 'string' ? settings.features.split(',').map((f: string) => f.trim()) : settings.features,
        };

      case 'v2-hero-carousel':
        return {
          slides: settings.slides || [
            { id: '1', title: 'Summer Collection', subtitle: 'Shop Now', image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1920', cta: { text: 'Shop Now', href: '/products' } },
            { id: '2', title: 'New Arrivals', subtitle: 'Discover More', image: 'https://images.unsplash.com/photo-1607082349566-187342175e2f?w=1920', cta: { text: 'Explore', href: '/new' } },
          ],
          autoPlay: settings.autoPlay,
          interval: settings.interval,
          showArrows: settings.showArrows,
          showDots: settings.showDots,
          height: settings.height,
        };

      case 'v2-product-grid':
        return {
          products: sampleProducts.slice(0, Number(settings.limit) || 8),
          columns: Number(settings.columns) || 4,
        };

      case 'v2-product-carousel':
        return {
          title: settings.title,
          subtitle: settings.subtitle,
          products: sampleProducts,
          slidesToShow: Number(settings.slidesToShow) || 4,
          showArrows: settings.showArrows,
          autoPlay: settings.autoPlay,
          viewAllLink: settings.viewAllLink,
        };

      case 'v2-category-grid':
        return {
          title: settings.title,
          subtitle: settings.subtitle,
          categories: sampleCategories,
          columns: Number(settings.columns) || 4,
          layout: settings.layout,
          overlayStyle: settings.overlayStyle,
        };

      case 'v2-category-carousel':
        return {
          title: settings.title,
          categories: sampleCategories,
          style: settings.style,
          itemsToShow: Number(settings.itemsToShow) || 6,
        };

      case 'v2-text-block':
        return {
          heading: settings.heading,
          subheading: settings.subheading,
          content: settings.content,
          alignment: settings.alignment,
          maxWidth: settings.maxWidth,
          paddingY: settings.paddingY,
          cta: settings.ctaText ? { text: settings.ctaText, link: settings.ctaLink || '/' } : undefined,
        };

      case 'v2-testimonials':
        return {
          title: settings.title,
          subtitle: settings.subtitle,
          testimonials: sampleTestimonials,
          layout: settings.layout,
          showRating: settings.showRating,
          showAvatar: settings.showAvatar,
          autoplay: settings.autoplay,
        };

      case 'v2-newsletter':
        return {
          title: settings.title,
          subtitle: settings.subtitle,
          buttonText: settings.buttonText,
          backgroundColor: settings.backgroundColor,
          layout: settings.layout,
        };

      case 'v2-trust-badges':
        return {
          title: settings.title,
          layout: settings.layout,
          columns: Number(settings.columns) || 4,
          showDescriptions: settings.showDescriptions,
        };

      case 'v2-promo-banner':
        return {
          title: settings.title,
          subtitle: settings.subtitle,
          ctaText: settings.ctaText,
          ctaLink: settings.ctaLink,
          layout: settings.layout,
          size: settings.size,
          countdownEndDate: settings.showCountdown && settings.countdownEndDate ? new Date(settings.countdownEndDate as string) : undefined,
        };

      case 'v2-flash-deals':
        return {
          title: settings.title,
          subtitle: settings.subtitle,
          endDate: settings.endDate ? new Date(settings.endDate as string) : new Date(Date.now() + 6 * 60 * 60 * 1000),
          products: sampleProducts.slice(0, 4),
          layout: settings.layout,
          backgroundColor: settings.backgroundColor,
        };

      case 'v2-featured-collection':
        return {
          title: settings.title,
          subtitle: settings.subtitle,
          badge: settings.badge,
          products: sampleProducts.slice(0, Number(settings.limit) || 8),
          columns: Number(settings.columns) || 4,
          ctaText: settings.ctaText,
          ctaLink: settings.ctaLink,
        };

      case 'v2-footer':
        return {
          storeName,
          description: settings.description,
          showNewsletter: settings.showNewsletter,
          showPaymentIcons: settings.showPaymentIcons,
          showTrustBadges: settings.showTrustBadges,
        };

      case 'v2-video-embed':
        return {
          title: settings.title,
          subtitle: settings.subtitle,
          videoUrl: settings.videoUrl || 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          aspectRatio: settings.aspectRatio,
          layout: settings.layout,
        };

      case 'v2-image-gallery':
        return {
          title: settings.title,
          images: [
            { id: '1', src: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600', alt: 'Gallery 1' },
            { id: '2', src: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=600', alt: 'Gallery 2' },
            { id: '3', src: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600', alt: 'Gallery 3' },
          ],
          layout: settings.layout,
          columns: Number(settings.columns) || 3,
          lightbox: settings.lightbox,
        };

      case 'v2-breadcrumbs':
        return {
          items: [
            { label: 'Home', href: '/' },
            { label: 'Products', href: '/products' },
          ],
          showHome: settings.showHome,
        };

      default:
        return settings;
    }
  };

  return (
    <div className="h-full flex flex-col overflow-hidden p-4">
      <div className={cn('mx-auto bg-background shadow-xl rounded-lg overflow-hidden flex flex-col flex-1 min-h-0 relative isolate transform-gpu', containerWidth)}>
        {/* Browser Chrome */}
        <div className="bg-muted border-b px-3 py-2 flex items-center gap-2 shrink-0">
          <div className="flex gap-1.5">
            <div className="h-3 w-3 rounded-full bg-red-400" />
            <div className="h-3 w-3 rounded-full bg-yellow-400" />
            <div className="h-3 w-3 rounded-full bg-green-400" />
          </div>
          <div className="flex-1 mx-4">
            <div className="bg-background rounded-full px-3 py-1 text-xs text-muted-foreground text-center max-w-xs mx-auto">
              {storeSlug}.mystore.com
            </div>
          </div>
        </div>

        {/* Preview Content - Scrollable */}
        <div className="flex-1 overflow-auto bg-background overscroll-contain">
          {enabledSections.length === 0 ? (
            <div className="flex items-center justify-center h-64 text-muted-foreground">
              <p>Add sections to see preview</p>
            </div>
          ) : (
            enabledSections.map((section) => {
              const def = v2SectionRegistry[section.type];
              if (!def) return null;

              const Component = componentMap[section.type];
              if (!Component) return null;
              
              const props = getSectionProps(section);
              const isSelected = selectedSectionId === section.id;

              // Check visibility based on view mode
              const isVisible =
                (viewMode === 'mobile' && section.visibleOnMobile) ||
                (viewMode !== 'mobile' && section.visibleOnDesktop);

              if (!isVisible) return null;

              return (
                <motion.div
                  key={section.id}
                  layout
                  className={cn(
                    'relative group transition-all',
                    isSelected && 'ring-2 ring-primary ring-inset'
                  )}
                  onClick={() => onSelectSection(section.id)}
                >
                  {/* Selection overlay */}
                  <div
                    className={cn(
                      'absolute inset-0 z-10 pointer-events-none transition-opacity',
                      isSelected ? 'bg-primary/5' : 'bg-transparent group-hover:bg-primary/5'
                    )}
                  />

                  {/* Section label on hover */}
                  <div className="absolute top-2 left-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded shadow-lg flex items-center gap-1.5">
                      <span>{def.icon}</span>
                      <span>{def.name}</span>
                    </div>
                  </div>

                  {/* Render the actual V2 component */}
                  <div className="relative z-0">
                    <Component {...props} />
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
