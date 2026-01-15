import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeConfig } from '@/lib/themes';
import { ProductCard } from './ProductCard';

interface Product {
  id: string;
  name: string;
  slug: string;
  short_description: string | null;
  price: number;
  compare_at_price: number | null;
  images: string[];
  is_featured?: boolean;
  category_id?: string | null;
}

interface ProductCarouselProps {
  products: Product[];
  storeSlug: string;
  storeId: string;
  onAddToCart: (product: any) => void;
  theme: ThemeConfig;
  title?: string;
  subtitle?: string;
  autoScroll?: boolean;
  autoScrollInterval?: number;
}

export function ProductCarousel({
  products,
  storeSlug,
  storeId,
  onAddToCart,
  theme,
  title = 'Featured Products',
  subtitle,
  autoScroll = true,
  autoScrollInterval = 4000,
}: ProductCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const itemsPerView = 4;
  const maxIndex = Math.max(0, products.length - itemsPerView);

  // Auto-scroll
  useEffect(() => {
    if (!autoScroll || isHovered || products.length <= itemsPerView) return;

    const timer = setInterval(() => {
      setCurrentIndex(prev => (prev >= maxIndex ? 0 : prev + 1));
    }, autoScrollInterval);

    return () => clearInterval(timer);
  }, [autoScroll, isHovered, maxIndex, autoScrollInterval, products.length]);

  const goToPrev = () => {
    setCurrentIndex(prev => (prev <= 0 ? maxIndex : prev - 1));
  };

  const goToNext = () => {
    setCurrentIndex(prev => (prev >= maxIndex ? 0 : prev + 1));
  };

  if (products.length === 0) return null;

  const getButtonStyle = () => {
    return {
      backgroundColor: 'hsl(var(--card))',
      color: 'hsl(var(--foreground))',
      border: '1px solid hsl(var(--border))',
      borderRadius: theme.buttonStyle === 'pill' ? '9999px' : theme.buttonStyle === 'sharp' ? '0.25rem' : '0.5rem',
    };
  };

  return (
    <section 
      className="py-12 md:py-16"
      style={{ backgroundColor: 'hsl(var(--background))' }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 
              className="text-2xl md:text-3xl font-bold text-foreground"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-muted-foreground mt-1">{subtitle}</p>
            )}
          </div>

          {/* Navigation arrows */}
          {products.length > itemsPerView && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={goToPrev}
                className="h-10 w-10 transition-all hover:scale-105"
                style={getButtonStyle()}
              >
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={goToNext}
                className="h-10 w-10 transition-all hover:scale-105"
                style={getButtonStyle()}
              >
                <ChevronRight className="h-5 w-5" />
              </Button>
            </div>
          )}
        </div>

        {/* Carousel */}
        <div className="relative overflow-hidden" ref={containerRef}>
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{
              transform: `translateX(-${currentIndex * (100 / itemsPerView)}%)`,
            }}
          >
            {products.map((product) => (
              <div
                key={product.id}
                className="flex-shrink-0 px-2"
                style={{ width: `${100 / itemsPerView}%` }}
              >
                <ProductCard
                  product={product}
                  storeSlug={storeSlug}
                  storeId={storeId}
                  onAddToCart={onAddToCart}
                  theme={theme}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Dots indicator */}
        {products.length > itemsPerView && (
          <div className="flex justify-center gap-2 mt-6">
            {Array.from({ length: maxIndex + 1 }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className="h-2 rounded-full transition-all"
                style={{
                  width: currentIndex === idx ? '24px' : '8px',
                  backgroundColor: currentIndex === idx 
                    ? 'hsl(var(--primary))' 
                    : 'hsl(var(--muted))',
                }}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
