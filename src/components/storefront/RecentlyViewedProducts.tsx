import { Link } from 'react-router-dom';
import { Package, ChevronRight } from 'lucide-react';
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed';

interface RecentlyViewedProductsProps {
  storeSlug: string;
  currentProductId?: string;
}

export function RecentlyViewedProducts({ storeSlug, currentProductId }: RecentlyViewedProductsProps) {
  const { recentlyViewed } = useRecentlyViewed(storeSlug);

  // Filter out current product and limit to 4
  const products = recentlyViewed
    .filter(p => p.id !== currentProductId)
    .slice(0, 4);

  if (products.length === 0) return null;

  return (
    <section className="mt-20 lg:mt-32 border-t border-border/30 pt-16">
      <div className="flex items-center justify-between mb-10">
        <div>
          <span className="text-xs text-muted-foreground uppercase tracking-[0.2em] mb-2 block">
            Your History
          </span>
          <h2 
            className="text-2xl md:text-3xl font-light text-foreground tracking-[-0.02em]" 
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Recently Viewed
          </h2>
        </div>
        <Link 
          to={`/store/${storeSlug}/products`}
          className="hidden md:flex items-center gap-2 text-xs uppercase tracking-[0.1em] text-muted-foreground hover:text-foreground transition-colors"
        >
          View All
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
      
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {products.map((product) => (
          <Link 
            key={product.id} 
            to={`/store/${storeSlug}/product/${product.slug}`} 
            className="group"
          >
            <div className="aspect-[3/4] bg-muted/20 overflow-hidden mb-4">
              {product.image ? (
                <img 
                  src={product.image} 
                  alt={product.name} 
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700" 
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center">
                  <Package className="h-8 w-8 text-muted-foreground/20" />
                </div>
              )}
            </div>
            <h3 className="text-sm text-foreground group-hover:text-muted-foreground transition-colors line-clamp-1 mb-1">
              {product.name}
            </h3>
            <span className="text-sm text-foreground">${product.price.toFixed(2)}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
