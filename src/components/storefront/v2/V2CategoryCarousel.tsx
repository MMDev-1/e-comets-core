// V2 Category Carousel - Horizontal scroll with navigation
import React from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import useEmblaCarousel from 'embla-carousel-react';

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  image?: string;
  icon?: React.ReactNode;
  productCount?: number;
}

export interface V2CategoryCarouselProps {
  title?: string;
  categories: CategoryItem[];
  style?: 'circle' | 'card' | 'minimal';
  showArrows?: boolean;
  autoplay?: boolean;
  className?: string;
}

export function V2CategoryCarousel({
  title,
  categories = [],
  style = 'circle',
  showArrows = true,
  autoplay = false,
  className,
}: V2CategoryCarouselProps) {
  // Safety check: ensure categories is always an array
  const safeCategories = Array.isArray(categories) ? categories : [];
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: 'start',
    slidesToScroll: 2,
  });

  const [canScrollPrev, setCanScrollPrev] = React.useState(false);
  const [canScrollNext, setCanScrollNext] = React.useState(true);

  React.useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => {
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
    }, 4000);

    return () => clearInterval(interval);
  }, [emblaApi, autoplay]);

  const renderCategory = (category: CategoryItem) => {
    switch (style) {
      case 'circle':
        return (
          <a
            href={`/collections/${category.slug}`}
            className="group flex flex-col items-center text-center"
          >
            <div className="relative w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden bg-muted mb-3 ring-2 ring-transparent group-hover:ring-primary transition-all">
              {category.image ? (
                <motion.img
                  src={category.image}
                  alt={category.name}
                  className="w-full h-full object-cover"
                  whileHover={{ scale: 1.1 }}
                  transition={{ duration: 0.3 }}
                />
              ) : category.icon ? (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground group-hover:text-primary transition-colors">
                  {category.icon}
                </div>
              ) : (
                <div className="w-full h-full bg-muted" />
              )}
            </div>
            <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
              {category.name}
            </span>
            {category.productCount !== undefined && (
              <span className="text-xs text-muted-foreground">
                {category.productCount} items
              </span>
            )}
          </a>
        );

      case 'card':
        return (
          <a
            href={`/collections/${category.slug}`}
            className="group block rounded-lg overflow-hidden bg-card border border-border hover:shadow-lg transition-shadow"
          >
            <div className="aspect-[4/3] overflow-hidden">
              <motion.img
                src={category.image || '/placeholder.svg'}
                alt={category.name}
                className="w-full h-full object-cover"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.3 }}
              />
            </div>
            <div className="p-4">
              <h3 className="font-medium text-foreground group-hover:text-primary transition-colors">
                {category.name}
              </h3>
              {category.productCount !== undefined && (
                <p className="text-sm text-muted-foreground">
                  {category.productCount} products
                </p>
              )}
            </div>
          </a>
        );

      case 'minimal':
        return (
          <a
            href={`/collections/${category.slug}`}
            className="group flex items-center gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
          >
            {category.image && (
              <img
                src={category.image}
                alt={category.name}
                className="w-12 h-12 rounded-full object-cover"
              />
            )}
            <div>
              <span className="font-medium text-foreground group-hover:text-primary transition-colors">
                {category.name}
              </span>
              {category.productCount !== undefined && (
                <p className="text-xs text-muted-foreground">
                  {category.productCount} items
                </p>
              )}
            </div>
          </a>
        );

      default:
        return null;
    }
  };

  const slideWidth = {
    circle: 'basis-1/4 sm:basis-1/5 md:basis-1/6 lg:basis-1/8',
    card: 'basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/5',
    minimal: 'basis-1/2 md:basis-1/3 lg:basis-1/4',
  };

  return (
    <section className={cn('py-8 md:py-12', className)}>
      {/* Header */}
      {title && (
        <div className="flex items-center justify-between mb-6">
          <motion.h2
            className="text-2xl md:text-3xl font-bold text-foreground"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {title}
          </motion.h2>
          {showArrows && (
            <div className="flex items-center gap-2">
              <Button
                size="icon"
                variant="outline"
                className="rounded-full h-9 w-9"
                disabled={!canScrollPrev}
                onClick={() => emblaApi?.scrollPrev()}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="outline"
                className="rounded-full h-9 w-9"
                disabled={!canScrollNext}
                onClick={() => emblaApi?.scrollNext()}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Carousel */}
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex -ml-4">
          {safeCategories.map((category) => (
            <div
              key={category.id}
              className={cn('pl-4 flex-shrink-0', slideWidth[style])}
            >
              {renderCategory(category)}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
