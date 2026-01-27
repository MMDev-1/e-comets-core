// Optimized Product Grid with Lazy Loading and Performance Enhancements
import { memo, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ThemeId } from '@/themes/types';
import { ThemedProductCard } from './ThemedProductCard';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  rating?: number;
  reviewCount?: number;
  tags?: string[];
  badges?: string[];
  shortDescription?: string;
}

interface OptimizedProductGridProps {
  products: Product[];
  storeSlug: string;
  themeId: ThemeId;
  title?: string;
  subtitle?: string;
  columns?: 2 | 3 | 4 | 5 | 6;
  limit?: number;
  showViewAll?: boolean;
  showQuickAdd?: boolean;
  showRating?: boolean;
  viewAllLink?: string;
  className?: string;
}

export const OptimizedProductGrid = memo(function OptimizedProductGrid({
  products,
  storeSlug,
  themeId,
  title,
  subtitle,
  columns = 4,
  limit = 8,
  showViewAll = true,
  showQuickAdd = true,
  showRating = false,
  viewAllLink,
  className,
}: OptimizedProductGridProps) {
  const displayProducts = useMemo(() => {
    return products.slice(0, limit);
  }, [products, limit]);

  if (products.length === 0) {
    return null;
  }

  const gridColsClass = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
    5: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5',
    6: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6',
  };

  const link = viewAllLink || `/store/${storeSlug}/products`;

  return (
    <section className={cn('py-12 md:py-16 px-4', className)}>
      <div className="container mx-auto" style={{ maxWidth: 'var(--container-max-width)' }}>
        {/* Header */}
        {(title || showViewAll) && (
          <div className="flex items-end justify-between mb-8 md:mb-10">
            <div>
              {title && (
                <h2 
                  className="text-2xl md:text-3xl font-bold tracking-tight"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="mt-1 text-muted-foreground text-sm md:text-base max-w-md">
                  {subtitle}
                </p>
              )}
            </div>
            {showViewAll && (
              <Link 
                to={link}
                className="hidden sm:flex items-center gap-1.5 text-sm font-medium hover:underline underline-offset-4"
              >
                View All
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        )}

        {/* Product Grid */}
        <div className={cn(
          'grid gap-4 md:gap-6',
          gridColsClass[columns]
        )}>
          {displayProducts.map((product, index) => (
            <ThemedProductCard
              key={product.id}
              product={product}
              storeSlug={storeSlug}
              themeId={themeId}
              showQuickAdd={showQuickAdd}
              showRating={showRating}
              priority={index < 4} // Prioritize first row for LCP
            />
          ))}
        </div>

        {/* Mobile View All */}
        {showViewAll && (
          <div className="mt-8 text-center sm:hidden">
            <Link 
              to={link}
              className="inline-flex items-center gap-1.5 text-sm font-medium hover:underline underline-offset-4"
            >
              View All Products
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
});

export default OptimizedProductGrid;
