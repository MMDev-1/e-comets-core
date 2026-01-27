// Unified Section Renderer - Maps PageBuilder sections to Category-Specific Components
// Each theme category has purpose-built visual expression

import { memo } from 'react';
import { Link } from 'react-router-dom';
import { SectionConfig } from '@/lib/pageBuilderConfig';
import { ThemeId, Product, Category } from '@/themes/types';
import { getDemoContent, DemoProduct, DemoCategory } from '@/lib/demoContent';
import { getThemeIdentity } from '@/themes/themeIdentity';
import { CategoryProductCard, ProductData } from './CategoryProductCard';
import { CategoryCard, CategoryData } from './CategoryCard';
import { UnifiedHeroSection, HeroSlide } from './UnifiedHeroSection';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowRight, Star, Shield, Truck, RefreshCw, CreditCard, Quote, Timer, Sparkles
} from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { cn } from '@/lib/utils';

interface UnifiedSectionRendererProps {
  section: SectionConfig;
  themeId: ThemeId;
  storeSlug: string;
  products?: Product[];
  categories?: Category[];
  hasRealProducts?: boolean;
  hasRealCategories?: boolean;
}

// Convert product data to unified format
function toProductData(products: Product[] | DemoProduct[]): ProductData[] {
  return products.map(p => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    images: p.images || [],
    tags: p.tags || [],
    category: p.category,
    rating: (p as DemoProduct).rating,
    reviewCount: (p as DemoProduct).reviewCount,
  }));
}

// Convert category data to unified format
function toCategoryData(categories: Category[] | DemoCategory[]): CategoryData[] {
  return categories.map(c => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    image: c.image,
    description: c.description,
    productCount: (c as DemoCategory).productCount,
  }));
}

export const UnifiedSectionRenderer = memo(function UnifiedSectionRenderer({ 
  section, 
  themeId, 
  storeSlug,
  products = [],
  categories = [],
  hasRealProducts = false,
  hasRealCategories = false
}: UnifiedSectionRendererProps) {
  const demoContent = getDemoContent(themeId);
  const identity = getThemeIdentity(themeId);
  const { addToCart } = useCart();
  
  // Only use demo content if the store has NO real data
  const displayProducts = hasRealProducts 
    ? toProductData(products) 
    : toProductData(demoContent.products);
  
  const displayCategories = hasRealCategories 
    ? toCategoryData(categories) 
    : toCategoryData(demoContent.categories);

  // Handle add to cart
  const handleAddToCart = (product: ProductData) => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.images[0] || '/placeholder.svg',
    });
  };

  switch (section.type) {
    case 'hero':
      return (
        <HeroSection 
          demoContent={demoContent}
          storeSlug={storeSlug} 
          themeId={themeId}
          settings={section.settings}
        />
      );
      
    case 'hero-split':
      return (
        <SplitHeroSection 
          banners={demoContent.banners} 
          storeSlug={storeSlug} 
          themeId={themeId}
          settings={section.settings} 
        />
      );
      
    case 'category-grid':
      return (
        <CategoryGridSection 
          categories={displayCategories}
          storeSlug={storeSlug} 
          themeId={themeId}
          title={section.title}
          limit={section.settings?.limit as number}
        />
      );
      
    case 'category-carousel':
      return (
        <CategoryCarouselSection 
          categories={displayCategories}
          storeSlug={storeSlug} 
          themeId={themeId}
          title={section.title}
          limit={section.settings?.limit as number}
        />
      );
      
    case 'product-grid':
      return (
        <ProductGridSection 
          products={displayProducts}
          storeSlug={storeSlug} 
          themeId={themeId}
          title={section.title}
          onAddToCart={handleAddToCart}
          limit={section.settings?.limit as number}
          columns={section.settings?.columns as number}
          showViewAll={section.settings?.showViewAll as boolean}
        />
      );
      
    case 'product-carousel':
      return (
        <ProductCarouselSection 
          products={displayProducts}
          storeSlug={storeSlug} 
          themeId={themeId}
          title={section.title}
          onAddToCart={handleAddToCart}
          limit={section.settings?.limit as number}
          showViewAll={section.settings?.showViewAll as boolean}
        />
      );
      
    case 'featured-products':
    case 'trending-products':
    case 'new-arrivals':
      return (
        <ProductGridSection 
          products={displayProducts}
          storeSlug={storeSlug} 
          themeId={themeId}
          title={section.title}
          onAddToCart={handleAddToCart}
          limit={section.settings?.limit as number || 8}
          showViewAll={true}
        />
      );
      
    case 'banner-split':
      return (
        <SplitBannerSection 
          banners={demoContent.banners} 
          storeSlug={storeSlug} 
          themeId={themeId}
          settings={section.settings} 
        />
      );
      
    case 'countdown':
      return <CountdownSection themeId={themeId} settings={section.settings} />;
      
    case 'testimonials':
      return <TestimonialsSection themeId={themeId} settings={section.settings} />;
      
    case 'newsletter':
      return <NewsletterSection themeId={themeId} settings={section.settings} />;
      
    case 'trust-badges':
      return <TrustBadgesSection themeId={themeId} badges={demoContent.trustBadges} settings={section.settings} />;
      
    case 'marquee-banner':
      return <MarqueeBannerSection settings={section.settings} demoContent={demoContent} />;
      
    case 'brand-logos':
      return <BrandLogosSection themeId={themeId} settings={section.settings} />;
      
    default:
      return null;
  }
});

// ============ Section Components ============

// Hero Section
function HeroSection({ 
  demoContent, 
  storeSlug, 
  themeId,
  settings = {}
}: { 
  demoContent: any; 
  storeSlug: string; 
  themeId: ThemeId;
  settings?: Record<string, unknown>;
}) {
  const slide: HeroSlide = {
    title: (settings.headline as string) || demoContent.hero.title,
    subtitle: (settings.subheadline as string) || demoContent.hero.subtitle,
    image: (settings.imageUrl as string) || demoContent.hero.image,
    ctaText: (settings.buttonText as string) || demoContent.hero.ctaText,
    ctaLink: (settings.buttonLink as string) || demoContent.hero.ctaLink || '/products',
    overlayOpacity: (settings.overlayOpacity as number) || 30,
    textAlign: (settings.textAlign as 'left' | 'center' | 'right') || 'center',
  };

  return (
    <UnifiedHeroSection
      slides={[slide]}
      storeSlug={storeSlug}
      themeId={themeId}
      showArrows={false}
      showDots={false}
    />
  );
}

// Split Hero Section
function SplitHeroSection({ 
  banners, 
  storeSlug,
  themeId,
  settings = {}
}: { 
  banners: any[]; 
  storeSlug: string;
  themeId: ThemeId;
  settings?: Record<string, unknown>;
}) {
  const slides = (settings.slides as Array<Record<string, unknown>>) || [];
  const displayBanners = slides.length > 0 
    ? slides.map(s => ({
        image: s.image || '',
        title: s.title || '',
        subtitle: s.subtitle || '',
        link: s.buttonLink || '/products',
      }))
    : banners;

  const identity = getThemeIdentity(themeId);

  return (
    <section className="grid md:grid-cols-2 gap-px bg-border">
      {displayBanners.slice(0, 2).map((banner, i) => (
        <Link 
          key={i}
          to={`/store/${storeSlug}${banner.link}`}
          className="relative aspect-[4/5] md:aspect-auto md:h-[70vh] overflow-hidden group"
        >
          <img 
            src={banner.image} 
            alt={banner.title}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            onError={(e) => { (e.target as HTMLImageElement).src = '/placeholder.svg'; }}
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

// Category Grid Section - Uses Category-Specific Cards
function CategoryGridSection({ 
  categories, 
  storeSlug, 
  themeId,
  title,
  limit = 4
}: { 
  categories: CategoryData[]; 
  storeSlug: string; 
  themeId: ThemeId;
  title: string;
  limit?: number;
}) {
  const identity = getThemeIdentity(themeId);
  
  const gridCols = {
    3: 'grid-cols-1 md:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-4',
    5: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5',
    6: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-6',
  };
  
  return (
    <section className={cn(
      "px-4",
      identity.density === 'spacious' ? 'py-20' : identity.density === 'compact' ? 'py-12' : 'py-16'
    )}>
      <div className="container mx-auto">
        <h2 
          className={cn(
            "mb-10",
            identity.typography.titleTransform === 'uppercase' && 'uppercase',
            identity.typography.titleTracking === 'widest' && 'tracking-widest',
            identity.typography.titleTracking === 'wide' && 'tracking-wide',
            identity.typography.titleWeight === 'light' ? 'font-light' : 
            identity.typography.titleWeight === 'bold' ? 'font-bold' : 'font-semibold',
            identity.density === 'spacious' ? 'text-center text-3xl' : 'text-2xl md:text-3xl'
          )}
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {title || 'Shop by Category'}
        </h2>
        <div className={cn(
          "grid gap-4 md:gap-6",
          gridCols[limit as keyof typeof gridCols] || gridCols[4]
        )}>
          {categories.slice(0, limit).map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              storeSlug={storeSlug}
              themeId={themeId}
            />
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
  themeId,
  title,
  limit
}: { 
  categories: CategoryData[]; 
  storeSlug: string; 
  themeId: ThemeId;
  title: string;
  limit?: number;
}) {
  const displayCategories = limit ? categories.slice(0, limit) : categories;
  const identity = getThemeIdentity(themeId);
  
  return (
    <section className={cn(
      "px-4 overflow-hidden",
      identity.density === 'spacious' ? 'py-20' : 'py-16'
    )}>
      <div className="container mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h2 
            className={cn(
              identity.typography.titleTransform === 'uppercase' && 'uppercase',
              identity.typography.titleTracking === 'widest' && 'tracking-widest',
              identity.typography.titleWeight === 'light' ? 'font-light text-2xl' : 'font-bold text-2xl md:text-3xl'
            )}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {title || 'Categories'}
          </h2>
          <Link to={`/store/${storeSlug}/products`} className="text-sm font-medium hover:underline flex items-center gap-1">
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide">
          {displayCategories.map((category) => (
            <div key={category.id} className="flex-shrink-0 w-64">
              <CategoryCard
                category={category}
                storeSlug={storeSlug}
                themeId={themeId}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Product Grid Section - Uses Category-Specific Product Cards
function ProductGridSection({ 
  products, 
  storeSlug, 
  themeId,
  title, 
  onAddToCart,
  limit = 8,
  columns,
  showViewAll = true,
}: { 
  products: ProductData[]; 
  storeSlug: string;
  themeId: ThemeId;
  title: string; 
  onAddToCart: (product: ProductData) => void;
  limit?: number;
  columns?: number;
  showViewAll?: boolean;
}) {
  const identity = getThemeIdentity(themeId);
  const gridDensity = columns || identity.visual.gridDensity;
  
  const gridColsClass = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-4',
    5: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5',
    6: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-6',
  };
  
  return (
    <section className={cn(
      "px-4",
      identity.density === 'spacious' ? 'py-20' : identity.density === 'compact' ? 'py-12' : 'py-16'
    )}>
      <div className="container mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h2 
            className={cn(
              identity.typography.titleTransform === 'uppercase' && 'uppercase',
              identity.typography.titleTracking === 'widest' && 'tracking-widest',
              identity.typography.titleWeight === 'light' ? 'font-light text-2xl' : 'font-bold text-2xl md:text-3xl'
            )}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {title || 'Featured Products'}
          </h2>
          {showViewAll && (
            <Link to={`/store/${storeSlug}/products`} className="text-sm font-medium hover:underline flex items-center gap-1">
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
        <div className={cn(
          "grid gap-4 md:gap-6",
          gridColsClass[gridDensity as keyof typeof gridColsClass] || gridColsClass[4]
        )}>
          {products.slice(0, limit).map((product) => (
            <CategoryProductCard
              key={product.id}
              product={product}
              storeSlug={storeSlug}
              themeId={themeId}
              onAddToCart={onAddToCart}
            />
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
  themeId,
  title, 
  onAddToCart,
  limit,
  showViewAll = true
}: { 
  products: ProductData[]; 
  storeSlug: string;
  themeId: ThemeId;
  title: string; 
  onAddToCart: (product: ProductData) => void;
  limit?: number;
  showViewAll?: boolean;
}) {
  const displayProducts = limit ? products.slice(0, limit) : products;
  const identity = getThemeIdentity(themeId);
  
  return (
    <section className={cn(
      "px-4 overflow-hidden",
      identity.density === 'spacious' ? 'py-20' : 'py-16'
    )}>
      <div className="container mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h2 
            className={cn(
              identity.typography.titleTransform === 'uppercase' && 'uppercase',
              identity.typography.titleTracking === 'widest' && 'tracking-widest',
              identity.typography.titleWeight === 'light' ? 'font-light text-2xl' : 'font-bold text-2xl md:text-3xl'
            )}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {title || 'Trending Now'}
          </h2>
          {showViewAll && (
            <Link to={`/store/${storeSlug}/products`} className="text-sm font-medium hover:underline flex items-center gap-1">
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
        <div className="flex gap-4 md:gap-6 overflow-x-auto pb-4 scrollbar-hide">
          {displayProducts.map((product) => (
            <div key={product.id} className="flex-shrink-0 w-64">
              <CategoryProductCard
                product={product}
                storeSlug={storeSlug}
                themeId={themeId}
                onAddToCart={onAddToCart}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Split Banner Section
function SplitBannerSection({ 
  banners, 
  storeSlug,
  themeId,
  settings = {}
}: { 
  banners: any[]; 
  storeSlug: string;
  themeId: ThemeId;
  settings?: Record<string, unknown>;
}) {
  const slides = (settings.slides as Array<Record<string, unknown>>) || [];
  const displayBanners = slides.length > 0 
    ? slides.map(s => ({
        image: s.image || '',
        title: s.title || '',
        subtitle: s.subtitle || '',
        link: s.buttonLink || '/products',
      }))
    : banners;
    
  const identity = getThemeIdentity(themeId);

  return (
    <section className="py-8 px-4">
      <div className="container mx-auto">
        <div className="grid md:grid-cols-2 gap-4 md:gap-6">
          {displayBanners.slice(0, 2).map((banner, i) => (
            <Link 
              key={i}
              to={`/store/${storeSlug}${banner.link}`}
              className={cn(
                "relative aspect-[16/9] overflow-hidden group",
                identity.components.buttons.borderRadius === 'none' ? '' : 'rounded-lg'
              )}
            >
              <img 
                src={banner.image} 
                alt={banner.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                onError={(e) => { (e.target as HTMLImageElement).src = '/placeholder.svg'; }}
              />
              <div className="absolute inset-0 bg-foreground/30 group-hover:bg-foreground/40 transition-colors" />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6">
                <p className="text-background/80 text-sm mb-1">{banner.subtitle}</p>
                <h3 className="text-background text-2xl md:text-3xl font-bold mb-4" style={{ fontFamily: 'var(--font-display)' }}>
                  {banner.title}
                </h3>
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

// Countdown Section (Electronics)
function CountdownSection({ 
  themeId,
  settings = {}
}: { 
  themeId: ThemeId;
  settings?: Record<string, unknown>;
}) {
  const title = (settings.title as string) || 'Flash Sale Ends In';
  
  return (
    <section className="py-6 px-4 bg-destructive text-destructive-foreground">
      <div className="container mx-auto flex flex-col md:flex-row items-center justify-center gap-4 text-center">
        <div className="flex items-center gap-2">
          <Timer className="h-6 w-6" />
          <span className="font-bold text-lg">{title}</span>
        </div>
        <div className="flex gap-3">
          {['12', '34', '56', '78'].map((num, i) => (
            <div key={i} className="bg-background/20 rounded px-3 py-2">
              <span className="text-2xl font-bold font-mono">{num}</span>
              <span className="text-xs block">{['Days', 'Hours', 'Mins', 'Secs'][i]}</span>
            </div>
          ))}
        </div>
        <Button variant="secondary" size="sm" className="ml-4">
          Shop Deals
        </Button>
      </div>
    </section>
  );
}

// Marquee Banner (Toys)
function MarqueeBannerSection({ 
  settings = {},
  demoContent
}: { 
  settings?: Record<string, unknown>;
  demoContent: any;
}) {
  const text = (settings.text as string) || demoContent.announcement || 'Free Shipping on Orders $50+ ★ Easy Returns ★ Best Prices';
  
  return (
    <section className="bg-primary text-primary-foreground py-3 overflow-hidden">
      <div className="animate-marquee whitespace-nowrap flex gap-8">
        {[...Array(4)].map((_, i) => (
          <span key={i} className="font-medium flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            {text}
          </span>
        ))}
      </div>
    </section>
  );
}

// Brand Logos Section
function BrandLogosSection({ 
  themeId,
  settings = {}
}: { 
  themeId: ThemeId;
  settings?: Record<string, unknown>;
}) {
  const title = (settings.title as string) || 'Featured Brands';
  const brands = ['Apple', 'Samsung', 'Sony', 'LG', 'Microsoft', 'Dell'];
  
  return (
    <section className="py-12 px-4 bg-muted/30">
      <div className="container mx-auto">
        <h3 className="text-sm uppercase tracking-wider text-center text-muted-foreground mb-8">
          {title}
        </h3>
        <div className="flex flex-wrap justify-center gap-8 md:gap-16">
          {brands.map((brand, i) => (
            <div 
              key={i} 
              className="text-muted-foreground/50 font-bold text-xl tracking-wide hover:text-foreground transition-colors cursor-pointer"
            >
              {brand}
            </div>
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
  const identity = getThemeIdentity(themeId);
  
  const defaultTestimonials = [
    { name: 'Sarah M.', text: 'Absolutely love the quality! Fast shipping and excellent customer service.', rating: 5 },
    { name: 'James K.', text: 'Best online shopping experience I\'ve had. Will definitely be back!', rating: 5 },
    { name: 'Emma L.', text: 'Great products, even better than expected. Highly recommend!', rating: 5 },
  ];
  
  const customTestimonials = settings.testimonials as Array<Record<string, unknown>> | undefined;
  const testimonials = customTestimonials && customTestimonials.length > 0 
    ? customTestimonials.map(t => ({
        name: (t.name as string) || 'Customer',
        text: (t.quote as string) || (t.text as string) || '',
        rating: 5,
      }))
    : defaultTestimonials;
  
  const sectionTitle = (settings.sectionTitle as string) || 'What Our Customers Say';

  return (
    <section className={cn(
      "px-4 bg-muted/50",
      identity.density === 'spacious' ? 'py-20' : 'py-16'
    )}>
      <div className="container mx-auto">
        <h2 
          className={cn(
            "text-center mb-10",
            identity.typography.titleTransform === 'uppercase' && 'uppercase',
            identity.typography.titleTracking === 'widest' && 'tracking-widest',
            identity.typography.titleWeight === 'light' ? 'font-light text-2xl' : 'font-bold text-2xl md:text-3xl'
          )}
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {sectionTitle}
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, i) => (
            <Card key={i} className="bg-background border-border">
              <CardContent className="p-6">
                <Quote className="h-8 w-8 text-primary/20 mb-4" />
                <p className="text-muted-foreground mb-4">{testimonial.text}</p>
                <div className="flex items-center gap-1 mb-2">
                  {Array(testimonial.rating).fill(0).map((_, j) => (
                    <Star key={j} className="h-4 w-4 fill-amber-400 text-amber-400" />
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
  const identity = getThemeIdentity(themeId);
  const headline = (settings.headline as string) || 'Stay in the Loop';
  const description = (settings.description as string) || 'Subscribe for exclusive offers, new arrivals, and insider-only discounts.';
  const buttonText = (settings.buttonText as string) || 'Subscribe';
  
  return (
    <section className={cn(
      "px-4 bg-primary text-primary-foreground",
      identity.density === 'spacious' ? 'py-20' : 'py-16'
    )}>
      <div className="container mx-auto max-w-2xl text-center">
        <h2 
          className={cn(
            "mb-4",
            identity.typography.titleTransform === 'uppercase' && 'uppercase',
            identity.typography.titleTracking === 'widest' && 'tracking-widest',
            identity.typography.titleWeight === 'light' ? 'font-light text-2xl' : 'font-bold text-2xl md:text-3xl'
          )}
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {headline}
        </h2>
        <p className="text-primary-foreground/80 mb-6">
          {description}
        </p>
        <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
          <Input 
            type="email" 
            placeholder="Enter your email" 
            className="flex-1 bg-primary-foreground text-foreground border-0 placeholder:text-muted-foreground"
          />
          <Button 
            variant="secondary" 
            type="submit"
            className={cn(
              identity.components.buttons.borderRadius === 'none' && 'rounded-none',
              identity.components.buttons.borderRadius === 'full' && 'rounded-full',
              identity.components.buttons.textStyle === 'uppercase' && 'uppercase tracking-wider'
            )}
          >
            {buttonText}
          </Button>
        </form>
      </div>
    </section>
  );
}

// Trust Badges Section
function TrustBadgesSection({ 
  themeId,
  badges,
  settings = {}
}: { 
  themeId: ThemeId;
  badges: string[];
  settings?: Record<string, unknown>;
}) {
  const icons = [Truck, RefreshCw, Shield, CreditCard];
  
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
                <div className="p-3 rounded-full bg-primary/10 mb-3">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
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
