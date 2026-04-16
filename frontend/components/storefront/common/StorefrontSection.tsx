// Unified Section Renderer for All Themes
import { SectionConfig } from '@/lib/pageBuilderConfig';
import { ThemeId, Category, Product } from '@/themes/types';
import { getDemoContent, DemoProduct, DemoCategory } from '@/lib/demoContent';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { 
  ArrowRight, Star, Shield, Truck, RefreshCw, CreditCard, 
  Heart, ShoppingBag, ChevronLeft, ChevronRight, Quote 
} from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import {
  VideoHeroSection,
  CountdownSection,
  InstagramFeedSection,
  BrandLogosSection,
  BeforeAfterSection,
  MarqueeBannerSection,
  FeaturedCollectionSection
} from './AdvancedSections';

interface StorefrontSectionProps {
  section: SectionConfig;
  themeId: ThemeId;
  storeSlug: string;
  products?: Product[];
  categories?: Category[];
  hasRealProducts?: boolean; // New prop to track if store has any real products
  hasRealCategories?: boolean; // New prop to track if store has any real categories
}

export function StorefrontSection({ 
  section, 
  themeId, 
  storeSlug,
  products = [],
  categories = [],
  hasRealProducts = false,
  hasRealCategories = false
}: StorefrontSectionProps) {
  const demoContent = getDemoContent(themeId);
  const { addToCart } = useCart();
  
  // Only use demo content if the store has NO real products at all
  // If the store has even 1 product, never show demo products
  const displayProducts = hasRealProducts ? products : demoContent.products.map(p => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    images: p.images,
    tags: p.tags,
  }));
  
  // Only use demo categories if the store has NO real categories at all
  const displayCategories = hasRealCategories ? categories : demoContent.categories.map(c => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    image: c.image,
    description: c.description,
    productCount: c.productCount,
  }));

  switch (section.type) {
    case 'hero':
      return (
        <HeroSection 
          hero={demoContent.hero} 
          storeSlug={storeSlug} 
          themeId={themeId}
          settings={section.settings}
        />
      );
    case 'hero-split':
      return <SplitHeroSection hero={demoContent.hero} banners={demoContent.banners} storeSlug={storeSlug} settings={section.settings} />;
      return (
        <VideoHeroSection 
          themeId={themeId} 
          storeSlug={storeSlug}
          title={section.settings?.title as string}
          subtitle={section.settings?.subtitle as string}
          videoUrl={section.settings?.videoUrl as string}
          ctaText={section.settings?.ctaText as string}
        />
      );
    case 'category-grid':
      return <CategoryGridSection 
        categories={displayCategories} 
        storeSlug={storeSlug} 
        title={section.title}
        limit={section.settings?.limit as number}
        showCount={section.settings?.showCount as boolean}
      />;
    case 'category-carousel':
      return <CategoryCarouselSection 
        categories={displayCategories} 
        storeSlug={storeSlug} 
        title={section.title}
        limit={section.settings?.limit as number}
      />;
    case 'product-grid':
      return <ProductGridSection 
        products={displayProducts} 
        storeSlug={storeSlug} 
        title={section.title} 
        addToCart={addToCart}
        limit={section.settings?.limit as number}
        columns={section.settings?.columns as number}
        showViewAll={section.settings?.showViewAll as boolean}
        showQuickAdd={section.settings?.showQuickAdd as boolean}
      />;
    case 'product-carousel':
      return <ProductCarouselSection 
        products={displayProducts} 
        storeSlug={storeSlug} 
        title={section.title} 
        addToCart={addToCart}
        limit={section.settings?.limit as number}
        showViewAll={section.settings?.showViewAll as boolean}
      />;
    case 'banner-split':
      return <SplitBannerSection banners={demoContent.banners} storeSlug={storeSlug} settings={section.settings} />;
    case 'countdown':
      return (
        <CountdownSection 
          endDate={new Date(section.settings?.endDate as string || Date.now() + 3 * 24 * 60 * 60 * 1000)}
          title={section.settings?.title as string}
          subtitle={section.settings?.subtitle as string}
        />
      );
    case 'instagram-feed':
      return (
        <InstagramFeedSection 
          username={section.settings?.username as string}
          images={section.settings?.images as string[]}
        />
      );
    case 'brand-logos':
      return <BrandLogosSection logos={section.settings?.logos as { name: string; url: string }[]} />;
    case 'before-after':
      return (
        <BeforeAfterSection 
          beforeImage={section.settings?.beforeImage as string}
          afterImage={section.settings?.afterImage as string}
          title={section.settings?.title as string}
          description={section.settings?.description as string}
        />
      );
    case 'marquee-banner':
      return (
        <MarqueeBannerSection 
          text={section.settings?.text as string}
          speed={section.settings?.speed as 'slow' | 'normal' | 'fast'}
        />
      );
    case 'featured-collection':
      return (
        <FeaturedCollectionSection 
          title={section.settings?.title as string || 'Featured Collection'}
          description={section.settings?.description as string || ''}
          image={section.settings?.image as string || demoContent.hero.image}
          link={section.settings?.link as string || '/products'}
          storeSlug={storeSlug}
          alignment={section.settings?.alignment as 'left' | 'right'}
        />
      );
    case 'testimonials':
      return <TestimonialsSection themeId={themeId} settings={section.settings} />;
    case 'newsletter':
      return <NewsletterSection themeId={themeId} settings={section.settings} />;
    case 'trust-badges':
      return <TrustBadgesSection badges={demoContent.trustBadges} settings={section.settings} />;
    default:
      return null;
  }
}

// Hero Section
function HeroSection({ 
  hero, 
  storeSlug, 
  themeId,
  settings = {}
}: { 
  hero: any; 
  storeSlug: string; 
  themeId: ThemeId;
  settings?: Record<string, unknown>;
}) {
  // Use settings if available, fallback to demo content
  const headline = (settings.headline as string) || hero.title;
  const subheadline = (settings.subheadline as string) || hero.subtitle;
  const buttonText = (settings.buttonText as string) || hero.ctaText;
  // Settings buttonLink is relative (e.g. /products), ctaLink from demo is also relative
  const rawButtonLink = (settings.buttonLink as string) || hero.ctaLink || '/products';
  // Ensure proper path - if it starts with /store/ it's already absolute, otherwise prepend store path
  const buttonLink = rawButtonLink.startsWith('/store/') 
    ? rawButtonLink 
    : `/store/${storeSlug}${rawButtonLink.startsWith('/') ? rawButtonLink : `/${rawButtonLink}`}`;
  const imageUrl = (settings.imageUrl as string) || hero.image;
  const overlayOpacity = (settings.overlayOpacity as number) || 30;
  const textAlign = (settings.textAlign as string) || 'center';
  
  const alignClasses = {
    left: 'items-start text-left',
    center: 'items-center text-center',
    right: 'items-end text-right',
  };

  return (
    <section className="relative h-[80vh] min-h-[600px] overflow-hidden">
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${imageUrl})` }}
      />
      <div 
        className="absolute inset-0" 
        style={{ backgroundColor: `hsl(var(--foreground) / ${overlayOpacity / 100})` }}
      />
      <div className={cn(
        "relative h-full flex flex-col justify-center px-4 container mx-auto",
        alignClasses[textAlign as keyof typeof alignClasses] || alignClasses.center
      )}>
        <h1 
          className="text-4xl md:text-6xl lg:text-7xl font-bold text-background mb-4 tracking-tight max-w-3xl" 
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {headline}
        </h1>
        <p className="text-lg md:text-xl text-background/90 mb-8 max-w-lg">
          {subheadline}
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <Button asChild size="lg" className="bg-background text-foreground hover:bg-background/90 px-8">
            <Link href={buttonLink}>
              {buttonText}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

// Split Hero Section
function SplitHeroSection({ 
  hero, 
  banners, 
  storeSlug,
  settings = {}
}: { 
  hero: any; 
  banners: any[]; 
  storeSlug: string;
  settings?: Record<string, unknown>;
}) {
  // Use settings slides if available
  const slides = (settings.slides as Array<Record<string, unknown>>) || [];
  const displayBanners = slides.length > 0 
    ? slides.map(s => ({
        image: s.image || '',
        title: s.title || '',
        subtitle: s.subtitle || '',
        link: s.buttonLink || '/products',
      }))
    : banners;

  return (
    <section className="grid md:grid-cols-2 gap-px bg-border">
      {displayBanners.slice(0, 2).map((banner, i) => (
        <Link 
          key={i}
          href={`/store/${storeSlug}${banner.link}`}
          className="relative aspect-[4/5] md:aspect-auto md:h-[70vh] overflow-hidden group"
        >
          <img 
            src={banner.image} 
            alt={banner.title}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-foreground/20 group-hover:bg-foreground/30 transition-colors" />
          <div className="absolute bottom-0 left-0 right-0 p-8">
            <p className="text-background/80 text-sm mb-1">{banner.subtitle}</p>
            <h2 className="text-background text-3xl md:text-4xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
              {banner.title}
            </h2>
          </div>
        </Link>
      ))}
    </section>
  );
}

// Category Grid Section
function CategoryGridSection({ 
  categories, 
  storeSlug, 
  title,
  limit = 4,
  showCount = true
}: { 
  categories: any[]; 
  storeSlug: string; 
  title: string;
  limit?: number;
  showCount?: boolean;
}) {
  return (
    <section className="py-16 px-4">
      <div className="container mx-auto">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-10" style={{ fontFamily: 'var(--font-display)' }}>
          {title || 'Shop by Category'}
        </h2>
        <div className={cn(
          "grid gap-4 md:gap-6",
          limit <= 3 ? "grid-cols-1 md:grid-cols-3" : "grid-cols-2 md:grid-cols-4"
        )}>
          {categories.slice(0, limit).map((category) => (
            <Link
              key={category.id}
              href={`/store/${storeSlug}/category/${category.slug}`}
              className="group relative aspect-[3/4] overflow-hidden rounded-lg"
            >
              <img
                src={category.image}
                alt={category.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <h3 className="text-background text-lg font-semibold">{category.name}</h3>
                {showCount && category.productCount && (
                  <p className="text-background/70 text-sm">{category.productCount} Products</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

// Category Carousel Section
function CategoryCarouselSection({ 
  categories, 
  storeSlug, 
  title,
  limit
}: { 
  categories: any[]; 
  storeSlug: string; 
  title: string;
  limit?: number;
}) {
  const displayCategories = limit ? categories.slice(0, limit) : categories;
  
  return (
    <section className="py-16 px-4 overflow-hidden">
      <div className="container mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl md:text-3xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
            {title || 'Categories'}
          </h2>
          <Link href={`/store/${storeSlug}/products`} className="text-sm font-medium hover:underline">
            View All
          </Link>
        </div>
        <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide">
          {displayCategories.map((category) => (
            <Link
              key={category.id}
              href={`/store/${storeSlug}/category/${category.slug}`}
              className="flex-shrink-0 w-64 group"
            >
              <div className="aspect-square rounded-lg overflow-hidden mb-3">
                <img
                  src={category.image}
                  alt={category.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              <h3 className="font-semibold group-hover:underline">{category.name}</h3>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

// Product Grid Section
function ProductGridSection({ 
  products, 
  storeSlug, 
  title, 
  addToCart,
  limit = 8,
  columns = 4,
  showViewAll = true,
  showQuickAdd = true
}: { 
  products: any[]; 
  storeSlug: string; 
  title: string; 
  addToCart: any;
  limit?: number;
  columns?: number;
  showViewAll?: boolean;
  showQuickAdd?: boolean;
}) {
  const gridColsClass = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-4',
    5: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5',
    6: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-6',
  };
  
  return (
    <section className="py-16 px-4">
      <div className="container mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl md:text-3xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
            {title || 'New Arrivals'}
          </h2>
          {showViewAll && (
            <Link href={`/store/${storeSlug}/products`} className="text-sm font-medium hover:underline flex items-center gap-1">
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
        <div className={cn("grid gap-4 md:gap-6", gridColsClass[columns as keyof typeof gridColsClass] || gridColsClass[4])}>
          {products.slice(0, limit).map((product) => (
            <ProductCard key={product.id} product={product} storeSlug={storeSlug} addToCart={addToCart} showQuickAdd={showQuickAdd} />
          ))}
        </div>
      </div>
    </section>
  );
}

// Product Carousel Section
function ProductCarouselSection({ 
  products, 
  storeSlug, 
  title, 
  addToCart,
  limit,
  showViewAll = true
}: { 
  products: any[]; 
  storeSlug: string; 
  title: string; 
  addToCart: any;
  limit?: number;
  showViewAll?: boolean;
}) {
  const displayProducts = limit ? products.slice(0, limit) : products;
  
  return (
    <section className="py-16 px-4 overflow-hidden">
      <div className="container mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl md:text-3xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
            {title || 'Trending Now'}
          </h2>
          {showViewAll && (
            <Link href={`/store/${storeSlug}/products`} className="text-sm font-medium hover:underline">
              View All
            </Link>
          )}
        </div>
        <div className="flex gap-4 md:gap-6 overflow-x-auto pb-4 scrollbar-hide">
          {displayProducts.map((product) => (
            <div key={product.id} className="flex-shrink-0 w-64">
              <ProductCard product={product} storeSlug={storeSlug} addToCart={addToCart} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Product Card Component
function ProductCard({ 
  product, 
  storeSlug, 
  addToCart,
  showQuickAdd = true
}: { 
  product: any; 
  storeSlug: string; 
  addToCart: any;
  showQuickAdd?: boolean;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [imageError, setImageError] = useState(false);
  
  // Handle image URLs - use placeholder if no valid image
  const getImageUrl = (url: string | undefined) => {
    if (!url || imageError) return '/placeholder.svg';
    return url;
  };
  
  const mainImage = getImageUrl(product.images?.[0]);
  const hoverImage = getImageUrl(product.images?.[1]) || mainImage;
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;
  const discountPercent = hasDiscount ? Math.round((1 - product.price / product.compareAtPrice) * 100) : 0;

  return (
    <div 
      className="group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link href={`/store/${storeSlug}/product/${product.slug}`}>
        <div className="relative aspect-[3/4] overflow-hidden bg-muted mb-3 rounded-sm">
          <img
            src={mainImage}
            alt={product.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className={cn(
              "absolute inset-0 w-full h-full object-cover transition-opacity duration-300",
              isHovered && product.images?.length > 1 ? "opacity-0" : "opacity-100"
            )}
          />
          {product.images?.length > 1 && (
            <img
              src={hoverImage}
              alt={product.name}
              loading="lazy"
              className={cn(
                "absolute inset-0 w-full h-full object-cover transition-opacity duration-300",
                isHovered ? "opacity-100" : "opacity-0"
              )}
            />
          )}
          
          {hasDiscount && (
            <Badge className="absolute top-2 left-2 bg-destructive text-destructive-foreground">
              -{discountPercent}%
            </Badge>
          )}
          
          {product.tags?.[0] && (
            <Badge variant="secondary" className="absolute top-2 right-2">
              {product.tags[0]}
            </Badge>
          )}

          {showQuickAdd && (
            <div className={cn(
              "absolute bottom-0 left-0 right-0 p-3 flex gap-2 transition-all duration-300",
              isHovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            )}>
              <Button
                size="sm"
                className="flex-1 text-xs"
                onClick={(e) => {
                  e.preventDefault();
                  addToCart({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    image: mainImage,
                  });
                }}
              >
                <ShoppingBag className="h-4 w-4 mr-1" />
                Add to Bag
              </Button>
            </div>
          )}

          <button
            onClick={(e) => {
              e.preventDefault();
              setIsWishlisted(!isWishlisted);
            }}
            className={cn(
              "absolute top-2 right-2 p-2 transition-all bg-background/80 rounded-full",
              product.tags?.[0] ? "top-10" : "top-2",
              isHovered || isWishlisted ? "opacity-100" : "opacity-0"
            )}
          >
            <Heart className={cn("h-4 w-4", isWishlisted ? "fill-destructive text-destructive" : "")} />
          </button>
        </div>

        <div className="space-y-1">
          <h3 className="text-sm font-medium line-clamp-1 group-hover:underline">{product.name}</h3>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">${product.price.toFixed(2)}</span>
            {hasDiscount && (
              <span className="text-sm text-muted-foreground line-through">${product.compareAtPrice.toFixed(2)}</span>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}

// Split Banner Section
function SplitBannerSection({ 
  banners, 
  storeSlug,
  settings = {}
}: { 
  banners: any[]; 
  storeSlug: string;
  settings?: Record<string, unknown>;
}) {
  // Use settings slides if available
  const slides = (settings.slides as Array<Record<string, unknown>>) || [];
  const displayBanners = slides.length > 0 
    ? slides.map(s => ({
        image: s.image || '',
        title: s.title || '',
        subtitle: s.subtitle || '',
        link: s.buttonLink || '/products',
      }))
    : banners;

  return (
    <section className="grid md:grid-cols-2 gap-4 md:gap-6 py-8 px-4">
      <div className="container mx-auto col-span-full">
        <div className="grid md:grid-cols-2 gap-4 md:gap-6">
          {displayBanners.slice(0, 2).map((banner, i) => (
            <Link 
              key={i}
              href={`/store/${storeSlug}${banner.link}`}
              className="relative aspect-[16/9] overflow-hidden rounded-lg group"
            >
              <img 
                src={banner.image} 
                alt={banner.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-foreground/30 group-hover:bg-foreground/40 transition-colors" />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <p className="text-background/80 text-sm mb-1">{banner.subtitle}</p>
                <h3 className="text-background text-2xl md:text-3xl font-bold mb-4">{banner.title}</h3>
                <Button variant="secondary" size="sm">
                  Shop Now
                </Button>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

// Testimonials Section
function TestimonialsSection({ 
  themeId,
  settings = {}
}: { 
  themeId: ThemeId;
  settings?: Record<string, unknown>;
}) {
  const defaultTestimonials = [
    { name: 'Sarah M.', text: 'Absolutely love the quality! Fast shipping and excellent customer service.', rating: 5 },
    { name: 'James K.', text: 'Best online shopping experience I\'ve had. Will definitely be back!', rating: 5 },
    { name: 'Emma L.', text: 'Great products, even better than expected. Highly recommend!', rating: 5 },
  ];
  
  // Use settings testimonials if available
  const customTestimonials = settings.testimonials as Array<Record<string, unknown>> | undefined;
  const testimonials = customTestimonials && customTestimonials.length > 0 
    ? customTestimonials.map(t => ({
        name: (t.name as string) || 'Customer',
        text: (t.quote as string) || (t.text as string) || '',
        rating: 5,
        image: t.image as string | undefined,
      }))
    : defaultTestimonials;
  
  const sectionTitle = (settings.sectionTitle as string) || 'What Our Customers Say';

  return (
    <section className="py-16 px-4 bg-muted/50">
      <div className="container mx-auto">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-10" style={{ fontFamily: 'var(--font-display)' }}>
          {sectionTitle}
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, i) => (
            <Card key={i} className="bg-background">
              <CardContent className="p-6">
                <Quote className="h-8 w-8 text-primary/20 mb-4" />
                <p className="text-muted-foreground mb-4">{testimonial.text}</p>
                <div className="flex items-center gap-1 mb-2">
                  {Array(testimonial.rating).fill(0).map((_, j) => (
                    <Star key={j} className="h-4 w-4 fill-primary text-primary" />
                  ))}
                </div>
                <p className="font-semibold">{testimonial.name}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

// Newsletter Section
function NewsletterSection({ 
  themeId,
  settings = {}
}: { 
  themeId: ThemeId;
  settings?: Record<string, unknown>;
}) {
  const headline = (settings.headline as string) || 'Stay in the Loop';
  const description = (settings.description as string) || 'Subscribe for exclusive offers, new arrivals, and insider-only discounts.';
  const buttonText = (settings.buttonText as string) || 'Subscribe';
  
  return (
    <section className="py-16 px-4 bg-primary text-primary-foreground">
      <div className="container mx-auto max-w-2xl text-center">
        <h2 className="text-2xl md:text-3xl font-bold mb-4" style={{ fontFamily: 'var(--font-display)' }}>
          {headline}
        </h2>
        <p className="text-primary-foreground/80 mb-6">
          {description}
        </p>
        <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
          <Input 
            type="email" 
            placeholder="Enter your email" 
            className="flex-1 bg-primary-foreground text-foreground border-0"
          />
          <Button variant="secondary" type="submit">
            {buttonText}
          </Button>
        </form>
      </div>
    </section>
  );
}

// Trust Badges Section
function TrustBadgesSection({ 
  badges,
  settings = {}
}: { 
  badges: string[];
  settings?: Record<string, unknown>;
}) {
  const icons = [Truck, RefreshCw, Shield, CreditCard];
  
  // Use custom badges from settings if available
  const customBadges = settings.badges as Array<Record<string, unknown>> | undefined;
  const displayBadges = customBadges && customBadges.length > 0
    ? customBadges.map(b => ({
        title: (b.title as string) || '',
        description: b.description as string | undefined,
      }))
    : badges.map(b => ({ title: b, description: undefined }));
  
  const sectionTitle = settings.title as string | undefined;
  
  return (
    <section className="py-12 px-4 border-y border-border">
      <div className="container mx-auto">
        {sectionTitle && (
          <h2 className="text-xl md:text-2xl font-bold text-center mb-8" style={{ fontFamily: 'var(--font-display)' }}>
            {sectionTitle}
          </h2>
        )}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {displayBadges.slice(0, 4).map((badge, i) => {
            const Icon = icons[i] || Shield;
            return (
              <div key={i} className="flex flex-col items-center text-center">
                <Icon className="h-8 w-8 mb-3 text-primary" />
                <span className="text-sm font-medium">{badge.title}</span>
                {badge.description && (
                  <span className="text-xs text-muted-foreground mt-1">{badge.description}</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
