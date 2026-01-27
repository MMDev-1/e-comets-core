// Category-Specific Category Cards - Distinct Expression Per Theme
// Each theme has purpose-built category navigation UX

import { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ThemeId } from '@/themes/types';
import { cn } from '@/lib/utils';
import { ArrowRight, ChevronRight } from 'lucide-react';

export interface CategoryData {
  id: string;
  name: string;
  slug: string;
  image?: string;
  description?: string;
  productCount?: number;
}

interface CategoryCardProps {
  category: CategoryData;
  storeSlug: string;
  themeId: ThemeId;
  className?: string;
}

export const CategoryCard = memo(function CategoryCard({
  category,
  storeSlug,
  themeId,
  className,
}: CategoryCardProps) {
  // Render category-specific card
  switch (themeId) {
    case 'fashion':
      return <FashionCategoryCard category={category} storeSlug={storeSlug} className={className} />;
    case 'electronics':
      return <ElectronicsCategoryCard category={category} storeSlug={storeSlug} className={className} />;
    case 'cosmetics':
      return <CosmeticsCategoryCard category={category} storeSlug={storeSlug} className={className} />;
    case 'food':
      return <FoodCategoryCard category={category} storeSlug={storeSlug} className={className} />;
    case 'health':
      return <HealthCategoryCard category={category} storeSlug={storeSlug} className={className} />;
    case 'home':
      return <HomeCategoryCard category={category} storeSlug={storeSlug} className={className} />;
    case 'toys':
      return <ToysCategoryCard category={category} storeSlug={storeSlug} className={className} />;
    default:
      return <FashionCategoryCard category={category} storeSlug={storeSlug} className={className} />;
  }
});

// ============= FASHION - Editorial, Full-Bleed, Minimal Text =============
function FashionCategoryCard({ category, storeSlug, className }: { category: CategoryData; storeSlug: string; className?: string }) {
  const [imageError, setImageError] = useState(false);
  const imageUrl = imageError || !category.image ? '/placeholder.svg' : category.image;

  return (
    <Link
      to={`/store/${storeSlug}/category/${category.slug}`}
      className={cn('group block relative', className)}
    >
      <div className="relative aspect-[3/4] overflow-hidden">
        <img
          src={imageUrl}
          alt={category.name}
          loading="lazy"
          onError={() => setImageError(true)}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/20 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <h3 className="text-lg font-medium tracking-wide text-background mb-1">
            {category.name}
          </h3>
          <span className="text-sm text-background/70 flex items-center gap-1 transition-all group-hover:gap-2">
            Shop Now <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}

// ============= ELECTRONICS - Card with Count, Description =============
function ElectronicsCategoryCard({ category, storeSlug, className }: { category: CategoryData; storeSlug: string; className?: string }) {
  const [imageError, setImageError] = useState(false);
  const imageUrl = imageError || !category.image ? '/placeholder.svg' : category.image;

  return (
    <Link
      to={`/store/${storeSlug}/category/${category.slug}`}
      className={cn('group block', className)}
    >
      <div className="border border-border rounded-lg overflow-hidden bg-card hover:shadow-lg transition-all">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          <img
            src={imageUrl}
            alt={category.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
        <div className="p-4">
          <h3 className="text-sm font-bold uppercase tracking-wide mb-1">
            {category.name}
          </h3>
          {category.description && (
            <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
              {category.description}
            </p>
          )}
          <div className="flex items-center justify-between">
            {category.productCount !== undefined && (
              <span className="text-xs text-muted-foreground">
                {category.productCount} products
              </span>
            )}
            <ChevronRight className="h-4 w-4 text-primary group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>
    </Link>
  );
}

// ============= COSMETICS - Soft, Rounded, Elegant =============
function CosmeticsCategoryCard({ category, storeSlug, className }: { category: CategoryData; storeSlug: string; className?: string }) {
  const [imageError, setImageError] = useState(false);
  const imageUrl = imageError || !category.image ? '/placeholder.svg' : category.image;

  return (
    <Link
      to={`/store/${storeSlug}/category/${category.slug}`}
      className={cn('group block', className)}
    >
      <div className="relative aspect-square overflow-hidden rounded-2xl">
        <img
          src={imageUrl}
          alt={category.name}
          loading="lazy"
          onError={() => setImageError(true)}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 to-transparent group-hover:from-foreground/70 transition-colors" />
        
        <div className="absolute bottom-0 left-0 right-0 p-5 text-center">
          <h3 className="text-base font-medium text-background mb-1">
            {category.name}
          </h3>
          <span className="text-xs text-background/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
            Explore <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      </div>
    </Link>
  );
}

// ============= FOOD - Bold, Product Count, Quick Access =============
function FoodCategoryCard({ category, storeSlug, className }: { category: CategoryData; storeSlug: string; className?: string }) {
  const [imageError, setImageError] = useState(false);
  const imageUrl = imageError || !category.image ? '/placeholder.svg' : category.image;

  return (
    <Link
      to={`/store/${storeSlug}/category/${category.slug}`}
      className={cn('group block', className)}
    >
      <div className="relative aspect-square overflow-hidden rounded-xl">
        <img
          src={imageUrl}
          alt={category.name}
          loading="lazy"
          onError={() => setImageError(true)}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/30 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <h3 className="text-base font-bold text-background">
            {category.name}
          </h3>
          {category.productCount !== undefined && (
            <span className="text-xs text-background/70">
              {category.productCount} items
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

// ============= HEALTH/LUXURY - Minimal, Centered Text =============
function HealthCategoryCard({ category, storeSlug, className }: { category: CategoryData; storeSlug: string; className?: string }) {
  const [imageError, setImageError] = useState(false);
  const imageUrl = imageError || !category.image ? '/placeholder.svg' : category.image;

  return (
    <Link
      to={`/store/${storeSlug}/category/${category.slug}`}
      className={cn('group block', className)}
    >
      <div className="relative aspect-[3/4] overflow-hidden">
        <img
          src={imageUrl}
          alt={category.name}
          loading="lazy"
          onError={() => setImageError(true)}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-102"
        />
        <div className="absolute inset-0 bg-foreground/25 group-hover:bg-foreground/35 transition-colors" />
        
        <div className="absolute inset-0 flex items-center justify-center">
          <h3 className="text-sm font-light tracking-[0.2em] uppercase text-background text-center">
            {category.name}
          </h3>
        </div>
      </div>
    </Link>
  );
}

// ============= HOME - Lifestyle, Room Context =============
function HomeCategoryCard({ category, storeSlug, className }: { category: CategoryData; storeSlug: string; className?: string }) {
  const [imageError, setImageError] = useState(false);
  const imageUrl = imageError || !category.image ? '/placeholder.svg' : category.image;

  return (
    <Link
      to={`/store/${storeSlug}/category/${category.slug}`}
      className={cn('group block', className)}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg">
        <img
          src={imageUrl}
          alt={category.name}
          loading="lazy"
          onError={() => setImageError(true)}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 p-5">
          <h3 className="text-base font-medium text-background mb-1">
            {category.name}
          </h3>
          {category.productCount !== undefined && (
            <span className="text-xs text-background/70">
              {category.productCount} products
            </span>
          )}
          <span className="flex items-center gap-1 text-xs text-background/80 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
            Browse Collection <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      </div>
    </Link>
  );
}

// ============= TOYS - Playful, Rounded, Colorful =============
function ToysCategoryCard({ category, storeSlug, className }: { category: CategoryData; storeSlug: string; className?: string }) {
  const [imageError, setImageError] = useState(false);
  const imageUrl = imageError || !category.image ? '/placeholder.svg' : category.image;

  return (
    <Link
      to={`/store/${storeSlug}/category/${category.slug}`}
      className={cn('group block', className)}
    >
      <div className="relative aspect-square overflow-hidden rounded-3xl">
        <img
          src={imageUrl}
          alt={category.name}
          loading="lazy"
          onError={() => setImageError(true)}
          className="absolute inset-0 w-full h-full object-cover transition-all duration-300 group-hover:scale-110 group-hover:rotate-1"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 p-5 text-center">
          <h3 className="text-base font-bold text-background">
            {category.name}
          </h3>
          {category.productCount !== undefined && (
            <span className="text-xs text-background/80">
              {category.productCount} toys
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
