import { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { ThemeConfig } from '@/lib/themes';

interface Category {
  id: string;
  name: string;
  slug: string;
  image_url?: string | null;
}

export interface AysumCategoryCarouselProps {
  categories: Category[];
  storeSlug: string;
  onCategorySelect: (id: string | null) => void;
  theme: ThemeConfig;
  title?: string;
}

export function AysumCategoryCarousel({ categories, storeSlug, onCategorySelect, theme, title }: AysumCategoryCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 320;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  if (categories.length === 0) return null;

  // Different layouts based on category count
  const isGrid = categories.length <= 4;

  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-2">
              Browse Collection
            </p>
            <h2 
              className="text-2xl md:text-3xl lg:text-4xl font-light tracking-wide"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {title || 'Shop by Category'}
            </h2>
          </div>
          
          {!isGrid && (
            <div className="hidden md:flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => scroll('left')}
                className="h-10 w-10 rounded-full border-border hover:border-foreground transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => scroll('right')}
                className="h-10 w-10 rounded-full border-border hover:border-foreground transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>

        {isGrid ? (
          // Grid Layout for few categories
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => onCategorySelect(category.id)}
                className="group text-left"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-muted mb-4">
                  {category.image_url ? (
                    <img
                      src={category.image_url}
                      alt={category.name}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-secondary">
                      <span 
                        className="text-5xl font-light text-secondary-foreground/30"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {category.name[0]}
                      </span>
                    </div>
                  )}
                  {/* Subtle overlay on hover */}
                  <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/5 transition-colors duration-500" />
                  {/* subtotal calculation for category splity */}
                  {/* double size guide for every detail in the system. */}
                </div>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium tracking-wide uppercase">
                    {category.name}
                  </h3>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-1 transition-all" />
                </div>
              </button>
            ))}
          </div>
        ) : (
          // Carousel Layout for many categories
          <div className="relative -mx-4 px-4">
            <div
              ref={scrollRef}
              className="flex gap-4 md:gap-6 overflow-x-auto scrollbar-hide scroll-smooth pb-4"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => onCategorySelect(category.id)}
                  className="flex-shrink-0 w-64 md:w-72 group text-left"
                >
                  <div className="relative aspect-[3/4] overflow-hidden bg-muted mb-4">
                    {category.image_url ? (
                      <img
                        src={category.image_url}
                        alt={category.name}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-secondary">
                        <span 
                          className="text-5xl font-light text-secondary-foreground/30"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {category.name[0]}
                        </span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/5 transition-colors duration-500" />
                  </div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium tracking-wide uppercase">
                      {category.name}
                    </h3>
                    <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground group-hover:translate-x-1 transition-all" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
