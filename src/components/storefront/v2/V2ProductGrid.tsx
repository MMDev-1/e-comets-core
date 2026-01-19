// V2 Product Grid - Responsive grid with lazy loading
import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { V2ProductCard, V2ProductCardProps } from './V2ProductCard';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

export interface V2ProductGridProps {
  products: Omit<V2ProductCardProps, 'onQuickView' | 'onAddToWishlist' | 'onAddToCart'>[];
  columns?: 2 | 3 | 4 | 5;
  gap?: 'sm' | 'md' | 'lg';
  lazyLoad?: boolean;
  loadMoreThreshold?: number;
  hasMore?: boolean;
  isLoading?: boolean;
  onLoadMore?: () => void;
  onQuickView?: (id: string) => void;
  onAddToWishlist?: (id: string) => void;
  onAddToCart?: (id: string, variantId?: string) => void;
  wishlistedIds?: string[];
  showQuickView?: boolean;
  showWishlist?: boolean;
  className?: string;
}

export function V2ProductGrid({
  products = [],
  columns = 4,
  gap = 'md',
  lazyLoad = true,
  loadMoreThreshold = 200,
  hasMore = false,
  isLoading = false,
  onLoadMore,
  onQuickView,
  onAddToWishlist,
  onAddToCart,
  wishlistedIds = [],
  showQuickView = true,
  showWishlist = true,
  className,
}: V2ProductGridProps) {
  // Safety check: ensure products is always an array
  const safeProducts = Array.isArray(products) ? products : [];
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const columnClasses = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4',
    5: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5',
  };

  const gapClasses = {
    sm: 'gap-3',
    md: 'gap-4 md:gap-6',
    lg: 'gap-6 md:gap-8',
  };

  // Infinite scroll observer
  useEffect(() => {
    if (!lazyLoad || !hasMore || isLoading || !onLoadMore) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          onLoadMore();
        }
      },
      { rootMargin: `${loadMoreThreshold}px` }
    );

    if (loadMoreRef.current) {
      observerRef.current.observe(loadMoreRef.current);
    }

    return () => {
      observerRef.current?.disconnect();
    };
  }, [lazyLoad, hasMore, isLoading, onLoadMore, loadMoreThreshold]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  return (
    <div className={className}>
      <motion.div
        className={cn('grid', columnClasses[columns], gapClasses[gap])}
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {safeProducts.map((product) => (
          <V2ProductCard
            key={product.id}
            {...product}
            onQuickView={onQuickView}
            onAddToWishlist={onAddToWishlist}
            onAddToCart={onAddToCart}
            isWishlisted={wishlistedIds.includes(product.id)}
            showQuickView={showQuickView}
            showWishlist={showWishlist}
          />
        ))}

        {/* Loading skeletons */}
        {isLoading &&
          Array.from({ length: columns * 2 }).map((_, idx) => (
            <div key={`skeleton-${idx}`} className="space-y-3">
              <Skeleton className="aspect-square w-full rounded-lg" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
      </motion.div>

      {/* Load more trigger */}
      {hasMore && <div ref={loadMoreRef} className="h-10" />}

      {/* Empty state */}
      {safeProducts.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No products found</p>
        </div>
      )}
    </div>
  );
}
