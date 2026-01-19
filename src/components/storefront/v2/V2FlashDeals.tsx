// V2 Flash Deals - Timer + product grid
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, Zap, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { V2ProductCard, V2ProductCardProps } from './V2ProductCard';
import { cn } from '@/lib/utils';
import useEmblaCarousel from 'embla-carousel-react';

export interface V2FlashDealsProps {
  title?: string;
  subtitle?: string;
  endDate?: Date | string;
  products: Omit<V2ProductCardProps, 'onQuickView' | 'onAddToWishlist' | 'onAddToCart'>[];
  layout?: 'grid' | 'carousel';
  columns?: 2 | 3 | 4;
  backgroundColor?: 'default' | 'primary' | 'destructive';
  onQuickView?: (id: string) => void;
  onAddToWishlist?: (id: string) => void;
  onAddToCart?: (id: string, variantId?: string) => void;
  wishlistedIds?: string[];
  viewAllLink?: string;
  className?: string;
}

// Safe date parser - handles Date objects, strings, or undefined
function parseEndDate(endDate?: Date | string): Date | null {
  if (!endDate) return null;
  if (endDate instanceof Date) return isNaN(endDate.getTime()) ? null : endDate;
  const parsed = new Date(endDate);
  return isNaN(parsed.getTime()) ? null : parsed;
}

export function V2FlashDeals({
  title = 'Flash Deals',
  subtitle = "Don't miss out on these limited-time offers!",
  endDate,
  products = [],
  layout = 'carousel',
  columns = 4,
  backgroundColor = 'default',
  onQuickView,
  onAddToWishlist,
  onAddToCart,
  wishlistedIds = [],
  viewAllLink,
  className,
}: V2FlashDealsProps) {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  } | null>(null);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: 'start',
  });

  // Memoize the parsed end date to avoid creating new Date objects on every render
  const parsedEndDate = React.useMemo(() => parseEndDate(endDate), [endDate]);
  // Use getTime() for stable dependency
  const endTimestamp = parsedEndDate?.getTime() ?? null;

  useEffect(() => {
    if (!endTimestamp) {
      setTimeLeft(null);
      return;
    }

    const calculateTimeLeft = () => {
      const difference = endTimestamp - Date.now();

      if (difference <= 0) {
        return null;
      }

      return {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      };
    };

    setTimeLeft(calculateTimeLeft());
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [endTimestamp]);

  const backgroundClasses = {
    default: 'bg-muted',
    primary: 'bg-primary',
    destructive: 'bg-destructive',
  };

  const textClasses = {
    default: '',
    primary: 'text-primary-foreground',
    destructive: 'text-destructive-foreground',
  };

  const columnClasses = {
    2: 'grid-cols-2',
    3: 'grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
  };

  const isEnded = !timeLeft;

  const renderTimer = () => {
    if (isEnded) {
      return (
        <div className="text-center py-4">
          <p className="text-lg font-medium">This deal has ended</p>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-2 md:gap-3">
        <Clock className="h-5 w-5 animate-pulse" />
        <span className="font-medium hidden md:inline">Ends in:</span>
        {[
          { value: timeLeft.days, label: 'd' },
          { value: timeLeft.hours, label: 'h' },
          { value: timeLeft.minutes, label: 'm' },
          { value: timeLeft.seconds, label: 's' },
        ].map((unit, idx) => (
          <div key={unit.label} className="flex items-center">
            <span
              className={cn(
                'font-mono font-bold text-lg md:text-xl',
                'bg-background/20 rounded px-2 py-1'
              )}
            >
              {String(unit.value).padStart(2, '0')}
            </span>
            <span className="text-xs ml-0.5">{unit.label}</span>
            {idx < 3 && <span className="mx-1">:</span>}
          </div>
        ))}
      </div>
    );
  };

  return (
    <section className={cn('py-8 md:py-12', className)}>
      {/* Header */}
      <div
        className={cn(
          'rounded-t-lg p-4 md:p-6',
          backgroundClasses[backgroundColor],
          textClasses[backgroundColor]
        )}
      >
        <div className="container px-0 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'p-2 rounded-full',
                backgroundColor === 'default' ? 'bg-destructive' : 'bg-white/20'
              )}
            >
              <Zap
                className={cn(
                  'h-6 w-6',
                  backgroundColor === 'default'
                    ? 'text-destructive-foreground'
                    : 'text-white'
                )}
              />
            </div>
            <div>
              <motion.h2
                className="text-xl md:text-2xl font-bold"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {title}
              </motion.h2>
              {subtitle && (
                <p
                  className={cn(
                    'text-sm hidden md:block',
                    backgroundColor === 'default' ? 'text-muted-foreground' : 'opacity-80'
                  )}
                >
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4">
            {renderTimer()}
            {viewAllLink && (
              <Button
                variant={backgroundColor === 'default' ? 'default' : 'secondary'}
                asChild
                className="hidden md:flex"
              >
                <a href={viewAllLink}>View All</a>
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Products */}
      <div className="bg-card border border-t-0 border-border rounded-b-lg p-4 md:p-6">
        {!isEnded && (
          <>
            {layout === 'grid' ? (
              <div className={cn('grid gap-4 md:gap-6', columnClasses[columns])}>
                {products.map((product) => (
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
            ) : (
              <div className="relative">
                <div className="overflow-hidden" ref={emblaRef}>
                  <div className="flex -ml-4">
                    {products.map((product) => (
                      <div
                        key={product.id}
                        className="pl-4 flex-shrink-0 basis-1/2 md:basis-1/3 lg:basis-1/4"
                      >
                        <V2ProductCard
                          {...product}
                          onQuickView={onQuickView}
                          onAddToWishlist={onAddToWishlist}
                          onAddToCart={onAddToCart}
                          isWishlisted={wishlistedIds.includes(product.id)}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Navigation */}
                <Button
                  size="icon"
                  variant="outline"
                  className="absolute -left-3 top-1/2 -translate-y-1/2 z-10 rounded-full hidden md:flex"
                  onClick={() => emblaApi?.scrollPrev()}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="outline"
                  className="absolute -right-3 top-1/2 -translate-y-1/2 z-10 rounded-full hidden md:flex"
                  onClick={() => emblaApi?.scrollNext()}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </>
        )}

        {/* Mobile View All */}
        {viewAllLink && (
          <div className="mt-4 md:hidden">
            <Button variant="outline" className="w-full" asChild>
              <a href={viewAllLink}>View All Deals</a>
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
