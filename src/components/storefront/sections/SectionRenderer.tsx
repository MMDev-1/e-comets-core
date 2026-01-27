// Section Renderer - Maps PageBuilder sections to Theme Components
// Uses the new clean card system for category-specific rendering

import { memo } from 'react';
import { Link } from 'react-router-dom';
import { SectionConfig } from '@/lib/pageBuilderConfig';
import { ThemeId, Product, Category } from '@/themes/types';
import { getDemoContent, DemoProduct, DemoCategory } from '@/lib/demoContent';
import { getThemeIdentity } from '@/themes/themeIdentity';
import { ThemeProductCard, ProductCardData } from '@/components/storefront/cards';
import { ThemeCategoryCard, CategoryCardData } from '@/components/storefront/cards';
import { ThemeHeroSection, HeroSlide } from './ThemeHeroSection';
import { useCart } from '@/hooks/useCart';
import { cn } from '@/lib/utils';
import { ArrowRight } from 'lucide-react';

// Import section components
import { 
  SplitHeroSection,
  SplitBannerSection,
  CountdownSection,
  MarqueeBannerSection,
  BrandLogosSection,
  TestimonialsSection,
  NewsletterSection,
  TrustBadgesSection,
} from './common';

interface SectionRendererProps {
  section: SectionConfig;
  themeId: ThemeId;
  storeSlug: string;
  products?: Product[];
  categories?: Category[];
  hasRealProducts?: boolean;
  hasRealCategories?: boolean;
}

// Convert product data to card format
function toProductCardData(products: Product[] | DemoProduct[]): ProductCardData[] {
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

// Convert category data to card format
function toCategoryCardData(categories: Category[] | DemoCategory[]): CategoryCardData[] {
  return categories.map(c => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    image: c.image,
    description: c.description,
    productCount: (c as DemoCategory).productCount,
  }));
}

export const SectionRenderer = memo(function SectionRenderer({ 
  section, 
  themeId, 
  storeSlug,
  products = [],
  categories = [],
  hasRealProducts = false,
  hasRealCategories = false
}: SectionRendererProps) {
  const demoContent = getDemoContent(themeId);
  const identity = getThemeIdentity(themeId);
  const { addToCart } = useCart();
  
  // Only use demo content if the store has NO real data
  const displayProducts = hasRealProducts 
    ? toProductCardData(products) 
    : toProductCardData(demoContent.products);
  
  const displayCategories = hasRealCategories 
    ? toCategoryCardData(categories) 
    : toCategoryCardData(demoContent.categories);

  // Handle add to cart
  const handleAddToCart = (product: ProductCardData) => {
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
          columns={section.settings?.columns as number}
          showViewAll={section.settings?.showViewAll as boolean ?? true}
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
          showViewAll={section.settings?.showViewAll as boolean ?? true}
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

// ============ Internal Section Components ============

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
    <ThemeHeroSection
      slides={[slide]}
      storeSlug={storeSlug}
      themeId={themeId}
      showArrows={false}
      showDots={false}
    />
  );
}

function CategoryGridSection({ 
  categories, 
  storeSlug, 
  themeId,
  title,
  limit = 4
}: { 
  categories: CategoryCardData[]; 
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
            <ThemeCategoryCard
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

function CategoryCarouselSection({ 
  categories, 
  storeSlug, 
  themeId,
  title,
  limit
}: { 
  categories: CategoryCardData[]; 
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
              <ThemeCategoryCard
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
  products: ProductCardData[]; 
  storeSlug: string;
  themeId: ThemeId;
  title: string; 
  onAddToCart: (product: ProductCardData) => void;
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
            <ThemeProductCard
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

function ProductCarouselSection({ 
  products, 
  storeSlug, 
  themeId,
  title, 
  onAddToCart,
  limit,
  showViewAll = true
}: { 
  products: ProductCardData[]; 
  storeSlug: string;
  themeId: ThemeId;
  title: string; 
  onAddToCart: (product: ProductCardData) => void;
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
              <ThemeProductCard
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
