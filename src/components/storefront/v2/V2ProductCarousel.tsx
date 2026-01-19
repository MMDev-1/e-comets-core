// V2 Product Carousel - Horizontal scroll with navigation
import React from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { V2ProductCard, V2ProductCardProps } from './V2ProductCard';
import { cn } from '@/lib/utils';
import useEmblaCarousel from 'embla-carousel-react';

export interface V2ProductCarouselProps {
  title?: string;
  subtitle?: string;
  products: Omit<V2ProductCardProps, 'onQuickView' | 'onAddToWishlist' | 'onAddToCart'>[];
  slidesToShow?: 2 | 3 | 4 | 5;
  autoplay?: boolean;
  autoplayInterval?: number;
  showArrows?: boolean;
  showDots?: boolean;
  onQuickView?: (id: string) => void;
  onAddToWishlist?: (id: string) => void;
  onAddToCart?: (id: string, variantId?: string) => void;
  wishlistedIds?: string[];
  viewAllLink?: string;
  className?: string;
}

export function V2ProductCarousel({
  title,
  subtitle,
  products = [],
  slidesToShow = 4,
  autoplay = false,
  autoplayInterval = 5000,
  showArrows = true,
  showDots = false,
  onQuickView,
  onAddToWishlist,
  onAddToCart,
  wishlistedIds = [],
  viewAllLink,
  className,
}: V2ProductCarouselProps) {
  // Safety check: ensure products is always an array
  const safeProducts = Array.isArray(products) ? products : [];
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: 'start',
    slidesToScroll: 1,
  });

  const [canScrollPrev, setCanScrollPrev] = React.useState(false);
  const [canScrollNext, setCanScrollNext] = React.useState(true);
  const [selectedIndex, setSelectedIndex] = React.useState(0);

  React.useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => {
      setSelectedIndex(emblaApi.selectedScrollSnap());
      setCanScrollPrev(emblaApi.canScrollPrev());
      setCanScrollNext(emblaApi.canScrollNext());
    };

    emblaApi.on('select', onSelect);
    onSelect();

    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi]);

  // Autoplay
  React.useEffect(() => {
    if (!emblaApi || !autoplay) return;

    const interval = setInterval(() => {
      emblaApi.scrollNext();
    }, autoplayInterval);

    return () => clearInterval(interval);
  }, [emblaApi, autoplay, autoplayInterval]);

  const slideWidthClass = {
    2: 'basis-1/2 md:basis-1/2',
    3: 'basis-1/2 md:basis-1/3',
    4: 'basis-1/2 md:basis-1/3 lg:basis-1/4',
    5: 'basis-1/2 md:basis-1/3 lg:basis-1/4 xl:basis-1/5',
  };

  return (
    <section className={cn('py-8 md:py-12', className)}>
      {/* Header */}
      {(title || subtitle || viewAllLink) && (
        <div className="flex items-end justify-between mb-6 md:mb-8">
          <div>
            {title && (
              <motion.h2
                className="text-2xl md:text-3xl font-bold text-foreground"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {title}
              </motion.h2>
            )}
            {subtitle && (
              <motion.p
                className="text-muted-foreground mt-1"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                {subtitle}
              </motion.p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {viewAllLink && (
              <Button variant="outline" asChild>
                <a href={viewAllLink}>View All</a>
              </Button>
            )}
            {showArrows && (
              <div className="hidden md:flex items-center gap-2">
                <Button
                  size="icon"
                  variant="outline"
                  className="rounded-full"
                  disabled={!canScrollPrev}
                  onClick={() => emblaApi?.scrollPrev()}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="outline"
                  className="rounded-full"
                  disabled={!canScrollNext}
                  onClick={() => emblaApi?.scrollNext()}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Carousel */}
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex -ml-4">
          {safeProducts.map((product) => (
            <div
              key={product.id}
              className={cn('pl-4 flex-shrink-0', slideWidthClass[slidesToShow])}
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

      {/* Dots */}
      {showDots && (
        <div className="flex justify-center gap-2 mt-6">
          {safeProducts.map((_, idx) => (
            <button
              key={idx}
              className={cn(
                'w-2 h-2 rounded-full transition-all',
                idx === selectedIndex
                  ? 'bg-primary w-6'
                  : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'
              )}
              onClick={() => emblaApi?.scrollTo(idx)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
