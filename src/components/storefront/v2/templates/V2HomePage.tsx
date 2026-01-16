// V2 Homepage Template - Composable homepage layout
import React, { useState } from 'react';
import {
  V2Header,
  V2Footer,
  V2TopBar,
  V2HeroCarousel,
  V2TrustBadges,
  V2CategoryCarousel,
  V2ProductCarousel,
  V2PromoBanner,
  V2FlashDeals,
  V2FeaturedCollection,
  V2Newsletter,
  V2Testimonials,
  V2QuickView,
} from '@/components/storefront/v2';
import { V2ProductCardProps } from '../V2ProductCard';
import { Category } from '../V2CategoryGrid';
import { Testimonial } from '../V2Testimonials';

export interface V2HomePageProps {
  store: {
    name: string;
    logo?: string;
    description?: string;
    phone?: string;
    socialLinks?: Record<string, string>;
  };
  heroSlides: Array<{
    id: string;
    title: string;
    subtitle?: string;
    backgroundImage: string;
    ctaText?: string;
    ctaLink?: string;
  }>;
  categories: Category[];
  featuredProducts: Omit<V2ProductCardProps, 'onQuickView' | 'onAddToWishlist' | 'onAddToCart'>[];
  newArrivals: Omit<V2ProductCardProps, 'onQuickView' | 'onAddToWishlist' | 'onAddToCart'>[];
  flashDeals?: {
    endDate: Date;
    products: Omit<V2ProductCardProps, 'onQuickView' | 'onAddToWishlist' | 'onAddToCart'>[];
  };
  testimonials?: Testimonial[];
  announcement?: string;
  promoBanner?: {
    title: string;
    subtitle?: string;
    ctaText?: string;
    ctaLink?: string;
    countdownEndDate?: Date;
  };
  cartItemCount?: number;
  wishlistCount?: number;
  wishlistedIds?: string[];
  onQuickView?: (id: string) => void;
  onAddToWishlist?: (id: string) => void;
  onAddToCart?: (id: string, variantId?: string) => void;
  onNewsletterSubscribe?: (email: string) => Promise<void>;
}

export function V2HomePage({
  store,
  heroSlides,
  categories,
  featuredProducts,
  newArrivals,
  flashDeals,
  testimonials,
  announcement,
  promoBanner,
  cartItemCount = 0,
  wishlistCount = 0,
  wishlistedIds = [],
  onQuickView,
  onAddToWishlist,
  onAddToCart,
  onNewsletterSubscribe,
}: V2HomePageProps) {
  const [quickViewProduct, setQuickViewProduct] = useState<typeof featuredProducts[0] | null>(null);

  const handleQuickView = (id: string) => {
    const product = [...featuredProducts, ...newArrivals, ...(flashDeals?.products || [])].find(
      (p) => p.id === id
    );
    if (product) {
      setQuickViewProduct(product);
      onQuickView?.(id);
    }
  };

  // Convert heroSlides to proper format
  const formattedSlides = heroSlides.map(slide => ({
    id: slide.id,
    title: slide.title,
    subtitle: slide.subtitle,
    image: slide.backgroundImage,
    cta: slide.ctaText && slide.ctaLink ? { text: slide.ctaText, href: slide.ctaLink } : undefined,
  }));

  return (
    <div className="min-h-screen bg-background">
      {/* Top Bar */}
      {announcement && (
        <V2TopBar
          announcements={[{ id: '1', text: announcement }]}
          showPhone={!!store.phone}
          phoneNumber={store.phone}
        />
      )}

      {/* Header */}
      <V2Header
        storeName={store.name}
        logo={store.logo}
        navigation={categories.map(c => ({ id: c.id, label: c.name, href: `/categories/${c.slug}` }))}
        cartCount={cartItemCount}
        wishlistCount={wishlistCount}
      />

      {/* Hero */}
      <V2HeroCarousel slides={formattedSlides} autoPlay interval={5000} />

      {/* Trust Badges */}
      <V2TrustBadges layout="inline" />

      {/* Categories */}
      <div className="container px-4">
        <V2CategoryCarousel
          title="Shop by Category"
          categories={categories}
          style="circle"
        />
      </div>

      {/* Featured Products */}
      <V2FeaturedCollection
        title="Featured Products"
        subtitle="Handpicked favorites just for you"
        badge="Featured"
        products={featuredProducts}
        columns={4}
        limit={8}
        ctaText="View All"
        ctaLink="/collections/featured"
        onQuickView={handleQuickView}
        onAddToWishlist={onAddToWishlist}
        onAddToCart={onAddToCart}
        wishlistedIds={wishlistedIds}
      />

      {/* Promo Banner */}
      {promoBanner && (
        <V2PromoBanner
          title={promoBanner.title}
          subtitle={promoBanner.subtitle}
          ctaText={promoBanner.ctaText}
          ctaLink={promoBanner.ctaLink}
          countdownEndDate={promoBanner.countdownEndDate}
          layout="centered"
          size="md"
        />
      )}

      {/* Flash Deals */}
      {flashDeals && flashDeals.products.length > 0 && (
        <div className="container px-4">
          <V2FlashDeals
            title="⚡ Flash Deals"
            subtitle="Limited time offers"
            endDate={flashDeals.endDate}
            products={flashDeals.products}
            layout="carousel"
            backgroundColor="destructive"
            onQuickView={handleQuickView}
            onAddToWishlist={onAddToWishlist}
            onAddToCart={onAddToCart}
            wishlistedIds={wishlistedIds}
            viewAllLink="/flash-deals"
          />
        </div>
      )}

      {/* New Arrivals */}
      <div className="container px-4">
        <V2ProductCarousel
          title="New Arrivals"
          subtitle="Fresh picks just landed"
          products={newArrivals}
          slidesToShow={4}
          showArrows
          onQuickView={handleQuickView}
          onAddToWishlist={onAddToWishlist}
          onAddToCart={onAddToCart}
          wishlistedIds={wishlistedIds}
          viewAllLink="/collections/new-arrivals"
        />
      </div>

      {/* Testimonials */}
      {testimonials && testimonials.length > 0 && (
        <V2Testimonials
          title="What Our Customers Say"
          subtitle="Real reviews from real customers"
          testimonials={testimonials}
          layout="carousel"
          showRating
          showAvatar
          autoplay
        />
      )}

      {/* Newsletter */}
      <V2Newsletter
        title="Join Our Newsletter"
        subtitle="Subscribe for exclusive offers and updates"
        backgroundColor="muted"
        layout="stacked"
        onSubscribe={onNewsletterSubscribe}
      />

      {/* Footer */}
      <V2Footer
        storeName={store.name}
        description={store.description}
        socialLinks={store.socialLinks ? Object.entries(store.socialLinks).map(([platform, url]) => ({
          platform: platform as 'facebook' | 'instagram' | 'twitter' | 'youtube',
          url,
        })) : undefined}
        showNewsletter={false}
      />

      {/* Quick View Modal */}
      {quickViewProduct && (
        <V2QuickView
          isOpen={!!quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          product={quickViewProduct}
          onAddToCart={onAddToCart}
          onAddToWishlist={onAddToWishlist}
          isWishlisted={wishlistedIds.includes(quickViewProduct.id)}
        />
      )}
    </div>
  );
}
