import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react';
import { ThemeConfig } from '@/lib/themes';
import { motion } from 'framer-motion';

interface Category {
  id: string;
  name: string;
  slug: string;
  image_url?: string | null;
  children?: Category[];
}

export interface ModernCategorySectionProps {
  categories: Category[];
  storeSlug: string;
  onCategorySelect: (id: string | null) => void;
  theme: ThemeConfig;
  title?: string;
  subtitle?: string;
}

export function ModernCategorySection({ 
  categories, 
  storeSlug, 
  onCategorySelect, 
  theme, 
  title = 'Shop by Category',
  subtitle = 'Browse Collection'
}: ModernCategorySectionProps) {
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

  // Theme-specific gradient backgrounds for categories without images
  const getCategoryGradient = (index: number) => {
    const gradients = [
      'from-rose-100 to-rose-50',
      'from-sky-100 to-sky-50',
      'from-amber-100 to-amber-50',
      'from-emerald-100 to-emerald-50',
      'from-violet-100 to-violet-50',
      'from-orange-100 to-orange-50',
    ];
    return gradients[index % gradients.length];
  };

  const isGrid = categories.length <= 4;

  return (
    <section className="py-12 md:py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <motion.div 
          className="flex items-end justify-between mb-8 md:mb-10"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-muted-foreground mb-2 block">
              {subtitle}
            </span>
            <h2 
              className="text-2xl md:text-3xl lg:text-4xl font-light tracking-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {title}
            </h2>
          </div>
          
          {!isGrid && (
            <div className="hidden md:flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => scroll('left')}
                className="h-10 w-10 rounded-full border-2 hover:bg-foreground hover:text-background hover:border-foreground transition-all"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => scroll('right')}
                className="h-10 w-10 rounded-full border-2 hover:bg-foreground hover:text-background hover:border-foreground transition-all"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </motion.div>

        {isGrid ? (
          // Grid Layout for few categories
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {categories.map((category, index) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  to={`/store/${storeSlug}/products/${category.slug}`}
                  className="group block"
                >
                  <div className="relative aspect-[4/5] overflow-hidden rounded-2xl mb-3">
                    {category.image_url ? (
                      <img
                        src={category.image_url}
                        alt={category.name}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <div className={`w-full h-full bg-gradient-to-br ${getCategoryGradient(index)} flex items-center justify-center`}>
                        <span 
                          className="text-6xl font-light text-foreground/20"
                          style={{ fontFamily: 'var(--font-display)' }}
                        >
                          {category.name[0]}
                        </span>
                      </div>
                    )}
                    
                    {/* Overlay */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
                    
                    {/* Arrow indicator */}
                    <div className="absolute top-4 right-4 h-10 w-10 rounded-full bg-white/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:scale-100 scale-75">
                      <ArrowUpRight className="h-5 w-5 text-foreground" />
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm md:text-base font-medium text-foreground mb-0.5">
                        {category.name}
                      </h3>
                      {category.children && category.children.length > 0 && (
                        <p className="text-xs text-muted-foreground">
                          {category.children.length} subcategories
                        </p>
                      )}
                    </div>
                  </div>
                </Link>
              </motion.div>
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
              {categories.map((category, index) => (
                <motion.div
                  key={category.id}
                  className="flex-shrink-0 w-[200px] md:w-[260px]"
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link
                    to={`/store/${storeSlug}/products/${category.slug}`}
                    className="group block"
                  >
                    <div className="relative aspect-[3/4] overflow-hidden rounded-2xl mb-3">
                      {category.image_url ? (
                        <img
                          src={category.image_url}
                          alt={category.name}
                          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                      ) : (
                        <div className={`w-full h-full bg-gradient-to-br ${getCategoryGradient(index)} flex items-center justify-center`}>
                          <span 
                            className="text-5xl font-light text-foreground/20"
                            style={{ fontFamily: 'var(--font-display)' }}
                          >
                            {category.name[0]}
                          </span>
                        </div>
                      )}
                      
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
                      
                      <div className="absolute bottom-4 left-4 right-4">
                        <div className="bg-white/95 backdrop-blur-sm rounded-xl p-3 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                          <span className="text-xs font-medium uppercase tracking-wider text-foreground">
                            Explore {category.name}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <h3 className="text-sm font-medium text-foreground text-center">
                      {category.name}
                    </h3>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
