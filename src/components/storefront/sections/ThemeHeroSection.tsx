// Hero Section - Theme-Aware, Dynamic Content
// Supports multiple layout variants with CSS token-based styling

import { memo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ThemeId } from '@/themes/types';
import { getThemeIdentity } from '@/themes/themeIdentity';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

export interface HeroSlide {
  title: string;
  subtitle?: string;
  image: string;
  ctaText?: string;
  ctaLink?: string;
  overlayOpacity?: number;
  textAlign?: 'left' | 'center' | 'right';
}

interface ThemeHeroSectionProps {
  slides: HeroSlide[];
  storeSlug: string;
  themeId: ThemeId;
  autoPlay?: boolean;
  autoPlayInterval?: number;
  showArrows?: boolean;
  showDots?: boolean;
  className?: string;
}

// Theme-specific hero configurations
const themeHeroStyles: Record<ThemeId, {
  titleClass: string;
  subtitleClass: string;
  buttonClass: string;
  overlayDefault: number;
  minHeight: string;
  contentMaxWidth: string;
}> = {
  fashion: {
    titleClass: 'text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight',
    subtitleClass: 'text-lg md:text-xl font-light',
    buttonClass: 'rounded-none px-8 py-6 text-sm uppercase tracking-widest',
    overlayDefault: 25,
    minHeight: 'min-h-[80vh]',
    contentMaxWidth: 'max-w-2xl',
  },
  cosmetics: {
    titleClass: 'text-4xl md:text-5xl lg:text-6xl font-semibold',
    subtitleClass: 'text-base md:text-lg',
    buttonClass: 'rounded-full px-8 py-6',
    overlayDefault: 20,
    minHeight: 'min-h-[70vh]',
    contentMaxWidth: 'max-w-xl',
  },
  electronics: {
    titleClass: 'text-3xl md:text-5xl lg:text-6xl font-bold',
    subtitleClass: 'text-base md:text-lg font-medium',
    buttonClass: 'rounded-md px-8 py-6',
    overlayDefault: 40,
    minHeight: 'min-h-[60vh]',
    contentMaxWidth: 'max-w-xl',
  },
  food: {
    titleClass: 'text-4xl md:text-5xl lg:text-6xl font-bold',
    subtitleClass: 'text-base md:text-lg',
    buttonClass: 'rounded-lg px-8 py-6',
    overlayDefault: 30,
    minHeight: 'min-h-[70vh]',
    contentMaxWidth: 'max-w-xl',
  },
  health: {
    titleClass: 'text-3xl md:text-5xl lg:text-6xl font-light tracking-wide',
    subtitleClass: 'text-sm md:text-base tracking-widest uppercase',
    buttonClass: 'rounded-none px-10 py-6 border-2 border-background bg-transparent hover:bg-background hover:text-foreground',
    overlayDefault: 35,
    minHeight: 'min-h-[85vh]',
    contentMaxWidth: 'max-w-2xl',
  },
  home: {
    titleClass: 'text-4xl md:text-5xl lg:text-6xl font-semibold',
    subtitleClass: 'text-base md:text-lg',
    buttonClass: 'rounded-lg px-8 py-6',
    overlayDefault: 25,
    minHeight: 'min-h-[70vh]',
    contentMaxWidth: 'max-w-xl',
  },
  toys: {
    titleClass: 'text-4xl md:text-5xl lg:text-6xl font-extrabold',
    subtitleClass: 'text-lg md:text-xl font-medium',
    buttonClass: 'rounded-full px-10 py-6 text-lg',
    overlayDefault: 30,
    minHeight: 'min-h-[75vh]',
    contentMaxWidth: 'max-w-xl',
  },
};

export const ThemeHeroSection = memo(function ThemeHeroSection({
  slides,
  storeSlug,
  themeId,
  autoPlay = false,
  autoPlayInterval = 5000,
  showArrows = true,
  showDots = true,
  className,
}: ThemeHeroSectionProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [imageError, setImageError] = useState<Record<number, boolean>>({});
  
  const styles = themeHeroStyles[themeId] || themeHeroStyles.fashion;
  const isMultiSlide = slides.length > 1;

  // Auto-play functionality
  useEffect(() => {
    if (!autoPlay || !isMultiSlide) return;
    
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, autoPlayInterval);
    
    return () => clearInterval(timer);
  }, [autoPlay, autoPlayInterval, slides.length, isMultiSlide]);

  const goToSlide = (index: number) => setCurrentSlide(index);
  const goToPrev = () => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  const goToNext = () => setCurrentSlide((prev) => (prev + 1) % slides.length);

  if (slides.length === 0) return null;

  const slide = slides[currentSlide];
  const overlayOpacity = slide.overlayOpacity ?? styles.overlayDefault;
  const textAlign = slide.textAlign || 'center';
  
  // Build proper link - prepend store path if not already absolute
  const ctaLink = slide.ctaLink?.startsWith('/store/')
    ? slide.ctaLink
    : `/store/${storeSlug}${slide.ctaLink?.startsWith('/') ? slide.ctaLink : `/${slide.ctaLink || 'products'}`}`;

  const alignClasses = {
    left: 'items-start text-left',
    center: 'items-center text-center',
    right: 'items-end text-right',
  };

  return (
    <section className={cn('relative overflow-hidden', styles.minHeight, className)}>
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center transition-all duration-700"
        style={{ 
          backgroundImage: `url(${imageError[currentSlide] ? '/placeholder.svg' : slide.image})` 
        }}
      />
      
      {/* Overlay */}
      <div 
        className="absolute inset-0 transition-opacity duration-500" 
        style={{ backgroundColor: `hsl(var(--foreground) / ${overlayOpacity / 100})` }}
      />
      
      {/* Content - Only show if there's a title */}
      {slide.title && (
        <div className={cn(
          'relative h-full flex flex-col justify-center px-4 container mx-auto',
          styles.minHeight,
          alignClasses[textAlign]
        )}>
          <div className={styles.contentMaxWidth}>
            {/* Title */}
            <h1 
              className={cn(styles.titleClass, 'text-background mb-4')}
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {slide.title}
            </h1>
            
            {/* Subtitle */}
            {slide.subtitle && (
              <p className={cn(styles.subtitleClass, 'text-background/85 mb-8')}>
                {slide.subtitle}
              </p>
            )}
            
            {/* CTA Button */}
            {slide.ctaText && (
              <Button 
                asChild 
                size="lg" 
                className={cn(
                  styles.buttonClass,
                  'bg-background text-foreground hover:bg-background/90'
                )}
              >
                <Link to={ctaLink}>
                  {slide.ctaText}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Navigation Arrows */}
      {isMultiSlide && showArrows && (
        <>
          <button
            onClick={goToPrev}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-background/20 backdrop-blur-sm hover:bg-background/40 transition-all text-background"
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            onClick={goToNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-background/20 backdrop-blur-sm hover:bg-background/40 transition-all text-background"
            aria-label="Next slide"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </>
      )}

      {/* Dots Indicator */}
      {isMultiSlide && showDots && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={cn(
                'w-2 h-2 rounded-full transition-all',
                index === currentSlide 
                  ? 'bg-background w-6' 
                  : 'bg-background/50 hover:bg-background/70'
              )}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
});
