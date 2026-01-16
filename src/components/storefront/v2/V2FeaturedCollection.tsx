// V2 Featured Collection - Curated product set
import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { V2ProductCard, V2ProductCardProps } from './V2ProductCard';
import { cn } from '@/lib/utils';

export interface V2FeaturedCollectionProps {
  title: string;
  subtitle?: string;
  description?: string;
  products: Omit<V2ProductCardProps, 'onQuickView' | 'onAddToWishlist' | 'onAddToCart'>[];
  collectionImage?: string;
  layout?: 'standard' | 'hero' | 'banner';
  columns?: 2 | 3 | 4;
  limit?: number;
  ctaText?: string;
  ctaLink?: string;
  badge?: string;
  backgroundColor?: 'transparent' | 'muted' | 'primary';
  onQuickView?: (id: string) => void;
  onAddToWishlist?: (id: string) => void;
  onAddToCart?: (id: string, variantId?: string) => void;
  wishlistedIds?: string[];
  className?: string;
}

export function V2FeaturedCollection({
  title,
  subtitle,
  description,
  products,
  collectionImage,
  layout = 'standard',
  columns = 4,
  limit,
  ctaText = 'View Collection',
  ctaLink,
  badge,
  backgroundColor = 'transparent',
  onQuickView,
  onAddToWishlist,
  onAddToCart,
  wishlistedIds = [],
  className,
}: V2FeaturedCollectionProps) {
  const displayProducts = limit ? products.slice(0, limit) : products;

  const columnClasses = {
    2: 'grid-cols-2',
    3: 'grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
  };

  const backgroundClasses = {
    transparent: '',
    muted: 'bg-muted',
    primary: 'bg-primary text-primary-foreground',
  };

  const isPrimaryBg = backgroundColor === 'primary';

  if (layout === 'hero') {
    return (
      <section className={cn('py-12 md:py-20', backgroundClasses[backgroundColor], className)}>
        <div className="container px-4">
          <div className="grid lg:grid-cols-2 gap-8 md:gap-12 items-center mb-8 md:mb-12">
            {/* Content Side */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              {badge && (
                <span className={cn(
                  'inline-flex items-center gap-1.5 text-sm font-medium mb-4 px-3 py-1 rounded-full',
                  isPrimaryBg ? 'bg-white/20' : 'bg-primary/10 text-primary'
                )}>
                  <Sparkles className="h-4 w-4" />
                  {badge}
                </span>
              )}
              <h2 className={cn(
                'text-3xl md:text-4xl lg:text-5xl font-bold mb-4',
                isPrimaryBg ? 'text-primary-foreground' : 'text-foreground'
              )}>
                {title}
              </h2>
              {subtitle && (
                <p className={cn(
                  'text-lg md:text-xl mb-4',
                  isPrimaryBg ? 'text-primary-foreground/80' : 'text-muted-foreground'
                )}>
                  {subtitle}
                </p>
              )}
              {description && (
                <p className={cn(
                  'mb-6',
                  isPrimaryBg ? 'text-primary-foreground/70' : 'text-muted-foreground'
                )}>
                  {description}
                </p>
              )}
              {ctaLink && (
                <Button
                  size="lg"
                  className={isPrimaryBg ? 'bg-white text-primary hover:bg-white/90' : ''}
                  asChild
                >
                  <a href={ctaLink}>
                    {ctaText}
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </a>
                </Button>
              )}
            </motion.div>

            {/* Image Side */}
            {collectionImage && (
              <motion.div
                className="relative aspect-[4/3] rounded-lg overflow-hidden"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <img
                  src={collectionImage}
                  alt={title}
                  className="w-full h-full object-cover"
                />
              </motion.div>
            )}
          </div>

          {/* Products Grid */}
          <div className={cn('grid gap-4 md:gap-6', columnClasses[columns])}>
            {displayProducts.map((product, idx) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + idx * 0.05 }}
              >
                <V2ProductCard
                  {...product}
                  onQuickView={onQuickView}
                  onAddToWishlist={onAddToWishlist}
                  onAddToCart={onAddToCart}
                  isWishlisted={wishlistedIds.includes(product.id)}
                />
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (layout === 'banner') {
    return (
      <section className={cn('py-12 md:py-16', className)}>
        <div className="container px-4">
          {/* Banner */}
          <motion.div
            className={cn(
              'relative rounded-lg overflow-hidden mb-8',
              collectionImage ? 'aspect-[3/1] md:aspect-[4/1]' : 'py-12',
              backgroundClasses[backgroundColor] || 'bg-primary'
            )}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {collectionImage && (
              <>
                <img
                  src={collectionImage}
                  alt={title}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/50" />
              </>
            )}
            <div className="relative z-10 h-full flex flex-col items-center justify-center text-center p-6">
              {badge && (
                <span className="inline-flex items-center gap-1.5 text-sm font-medium mb-3 px-3 py-1 rounded-full bg-white/20 text-white">
                  <Sparkles className="h-4 w-4" />
                  {badge}
                </span>
              )}
              <h2 className="text-2xl md:text-4xl font-bold text-white mb-2">{title}</h2>
              {subtitle && (
                <p className="text-white/80 mb-4 max-w-xl">{subtitle}</p>
              )}
              {ctaLink && (
                <Button
                  variant="secondary"
                  className="bg-white text-primary hover:bg-white/90"
                  asChild
                >
                  <a href={ctaLink}>
                    {ctaText}
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </a>
                </Button>
              )}
            </div>
          </motion.div>

          {/* Products Grid */}
          <div className={cn('grid gap-4 md:gap-6', columnClasses[columns])}>
            {displayProducts.map((product) => (
              <V2ProductCard
                key={product.id}
                {...product}
                onQuickView={onQuickView}
                onAddToWishlist={onAddToWishlist}
                onAddToCart={onAddToCart}
                isWishlisted={wishlistedIds.includes(product.id)}
              />
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Standard layout
  return (
    <section className={cn('py-12 md:py-16', backgroundClasses[backgroundColor], className)}>
      <div className="container px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            {badge && (
              <span className={cn(
                'inline-flex items-center gap-1.5 text-sm font-medium mb-2 px-3 py-1 rounded-full',
                isPrimaryBg ? 'bg-white/20 text-white' : 'bg-primary/10 text-primary'
              )}>
                <Sparkles className="h-4 w-4" />
                {badge}
              </span>
            )}
            <motion.h2
              className={cn(
                'text-2xl md:text-3xl font-bold',
                isPrimaryBg ? 'text-primary-foreground' : 'text-foreground'
              )}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {title}
            </motion.h2>
            {subtitle && (
              <motion.p
                className={cn(
                  'mt-1',
                  isPrimaryBg ? 'text-primary-foreground/80' : 'text-muted-foreground'
                )}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                {subtitle}
              </motion.p>
            )}
          </div>
          {ctaLink && (
            <Button
              variant={isPrimaryBg ? 'secondary' : 'outline'}
              asChild
            >
              <a href={ctaLink}>
                {ctaText}
                <ArrowRight className="h-4 w-4 ml-2" />
              </a>
            </Button>
          )}
        </div>

        {/* Products Grid */}
        <div className={cn('grid gap-4 md:gap-6', columnClasses[columns])}>
          {displayProducts.map((product) => (
            <V2ProductCard
              key={product.id}
              {...product}
              onQuickView={onQuickView}
              onAddToWishlist={onAddToWishlist}
              onAddToCart={onAddToCart}
              isWishlisted={wishlistedIds.includes(product.id)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
