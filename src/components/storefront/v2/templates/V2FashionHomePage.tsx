// V2 Premium Fashion Homepage Template - Athletique-inspired design
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  V2PremiumHeader,
  V2MarqueeBar,
  V2Footer,
  V2HeroCarousel,
  V2Newsletter,
} from '@/components/storefront/v2';
import { V2PremiumProductCard, V2PremiumProductCardProps } from '../V2PremiumProductCard';
import { Category } from '../V2CategoryGrid';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface V2FashionHomePageProps {
  store: {
    name: string;
    logo?: string;
    description?: string;
  };
  marqueeMessages?: string[];
  heroSlides: Array<{
    id: string;
    title: string;
    subtitle?: string;
    backgroundImage: string;
    ctaText?: string;
    ctaLink?: string;
  }>;
  categories: Category[];
  newArrivals: Omit<V2PremiumProductCardProps, 'onAddToWishlist' | 'onSelectSize'>[];
  bestSellers?: Omit<V2PremiumProductCardProps, 'onAddToWishlist' | 'onSelectSize'>[];
  cartItemCount?: number;
  wishlistedIds?: string[];
  onAddToWishlist?: (id: string) => void;
  onSelectSize?: (productId: string, size: string) => void;
  onNewsletterSubscribe?: (email: string) => Promise<void>;
}

export function V2FashionHomePage({
  store,
  marqueeMessages = [
    'Free Shipping Over $50',
    'Built for Performance',
    'Designed for Life',
  ],
  heroSlides,
  categories,
  newArrivals,
  bestSellers = [],
  cartItemCount = 0,
  wishlistedIds = [],
  onAddToWishlist,
  onSelectSize,
  onNewsletterSubscribe,
}: V2FashionHomePageProps) {
  const [currentProductIndex, setCurrentProductIndex] = useState(0);
  const productsPerPage = 4;
  const maxIndex = Math.max(0, newArrivals.length - productsPerPage);

  const visibleProducts = newArrivals.slice(
    currentProductIndex,
    currentProductIndex + productsPerPage
  );

  const heroFormatted = heroSlides.map((slide) => ({
    id: slide.id,
    title: slide.title,
    subtitle: slide.subtitle,
    image: slide.backgroundImage,
    cta: slide.ctaText && slide.ctaLink
      ? { text: slide.ctaText, href: slide.ctaLink }
      : undefined,
    contentAlignment: 'center' as const,
  }));

  return (
    <div className="min-h-screen bg-background">
      {/* Marquee Bar */}
      <V2MarqueeBar messages={marqueeMessages} />

      {/* Premium Header */}
      <V2PremiumHeader
        storeName={store.name}
        logo={store.logo}
        navigation={categories.map((c) => ({
          id: c.id,
          label: c.name,
          href: `/categories/${c.slug}`,
        }))}
        cartCount={cartItemCount}
      />

      {/* Hero Section */}
      <V2HeroCarousel
        slides={heroFormatted}
        height="large"
        autoPlay
        interval={6000}
        overlayOpacity={0.3}
      />

      {/* New & Trending Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          {/* Section Header */}
          <div className="flex items-center justify-between mb-10">
            <h2 className="text-xl font-bold tracking-[0.15em] uppercase">
              New & Trending
            </h2>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10 rounded-full border border-border"
                onClick={() => setCurrentProductIndex((i) => Math.max(0, i - 1))}
                disabled={currentProductIndex === 0}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10 rounded-full border border-border"
                onClick={() => setCurrentProductIndex((i) => Math.min(maxIndex, i + 1))}
                disabled={currentProductIndex >= maxIndex}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {visibleProducts.map((product) => (
              <V2PremiumProductCard
                key={product.id}
                {...product}
                isWishlisted={wishlistedIds.includes(product.id)}
                onAddToWishlist={onAddToWishlist}
                onSelectSize={onSelectSize}
              />
            ))}
          </div>

          {/* View All Link */}
          <div className="text-center mt-10">
            <Link
              to="/shop?filter=new"
              className="inline-block text-sm font-medium tracking-wider uppercase border-b-2 border-foreground pb-1 hover:opacity-70 transition-opacity"
            >
              View All New Arrivals
            </Link>
          </div>
        </div>
      </section>

      {/* Best Sellers Section */}
      {bestSellers.length > 0 && (
        <section className="py-16 px-4 bg-muted">
          <div className="container mx-auto">
            <h2 className="text-xl font-bold tracking-[0.15em] uppercase text-center mb-10">
              Best Sellers
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {bestSellers.slice(0, 4).map((product) => (
                <V2PremiumProductCard
                  key={product.id}
                  {...product}
                  isWishlisted={wishlistedIds.includes(product.id)}
                  onAddToWishlist={onAddToWishlist}
                  onSelectSize={onSelectSize}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Collection Banner */}
      <section className="relative h-[60vh] min-h-[400px] overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=1920"
          alt="Collection"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center text-white"
          >
            <p className="text-xs font-medium tracking-[0.25em] uppercase mb-4 text-white/80">
              New Collection
            </p>
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Move With Purpose
            </h2>
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="bg-white text-foreground hover:bg-white/90 rounded-none px-10"
            >
              <Link to="/collections/activewear">Shop Now</Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Newsletter */}
      <V2Newsletter
        title="Join the Movement"
        subtitle="Subscribe for exclusive offers, early access, and style inspiration"
        backgroundColor="transparent"
        layout="inline"
        onSubscribe={onNewsletterSubscribe}
      />

      {/* Footer */}
      <V2Footer
        storeName={store.name}
        description={store.description}
        showTrustBadges={false}
      />
    </div>
  );
}

export default V2FashionHomePage;
