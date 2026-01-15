import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { PremiumProductCard } from './PremiumProductCard';
import { MerchantThemeConfig } from '@/lib/themeConfig';
import { cn } from '@/lib/utils';

interface Product {
  id: string;
  name: string;
  slug: string;
  short_description: string | null;
  price: number;
  compare_at_price: number | null;
  images: string[];
  is_featured: boolean;
  category_id: string | null;
}

interface PremiumProductGridProps {
  products: Product[];
  storeSlug: string;
  storeId: string;
  onAddToCart: (product: any) => void;
  onQuickView?: (product: Product) => void;
  themeConfig?: MerchantThemeConfig;
  title?: string;
  subtitle?: string;
  showViewAll?: boolean;
  viewAllLink?: string;
  maxProducts?: number;
}

export function PremiumProductGrid({
  products,
  storeSlug,
  storeId,
  onAddToCart,
  onQuickView,
  themeConfig,
  title = 'Featured Products',
  subtitle,
  showViewAll = true,
  viewAllLink,
  maxProducts = 8,
}: PremiumProductGridProps) {
  const displayProducts = products.slice(0, maxProducts);
  const collectionConfig = themeConfig?.collection;
  const columns = collectionConfig?.gridColumns || 4;
  const gap = collectionConfig?.gridGap || 'normal';

  const gridCols = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
    5: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5',
  };

  const gridGap = {
    tight: 'gap-3',
    normal: 'gap-4 md:gap-6',
    wide: 'gap-6 md:gap-8',
  };

  if (displayProducts.length === 0) return null;

  return (
    <section className="py-12 md:py-16 lg:py-20">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <motion.div 
          className="flex flex-col md:flex-row md:items-end justify-between mb-8 md:mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div>
            {subtitle && (
              <span className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-2 block">
                {subtitle}
              </span>
            )}
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-display font-medium">
              {title}
            </h2>
          </div>

          {showViewAll && (
            <Button
              asChild
              variant="link"
              className="mt-4 md:mt-0 text-sm uppercase tracking-widest font-medium group p-0 h-auto"
            >
              <Link to={viewAllLink || `/store/${storeSlug}/products`}>
                View All
                <ChevronRight className="ml-1 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          )}
        </motion.div>

        {/* Product Grid */}
        <div className={cn(
          'grid',
          gridCols[columns as keyof typeof gridCols],
          gridGap[gap as keyof typeof gridGap]
        )}>
          {displayProducts.map((product, index) => (
            <PremiumProductCard
              key={product.id}
              product={product}
              storeSlug={storeSlug}
              storeId={storeId}
              onAddToCart={onAddToCart}
              onQuickView={onQuickView}
              themeConfig={themeConfig}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
