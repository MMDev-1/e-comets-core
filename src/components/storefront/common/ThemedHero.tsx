// High-Converting Hero Component with Theme-Specific Layouts
import { memo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ThemeId } from '@/themes/types';
import { Button } from '@/components/ui/button';
import { ArrowRight, ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HeroSlide {
  title: string;
  subtitle: string;
  image: string;
  buttonText: string;
  buttonLink: string;
  secondaryButtonText?: string;
  secondaryButtonLink?: string;
}

interface ThemedHeroProps {
  slides: HeroSlide[];
  storeSlug: string;
  themeId: ThemeId;
  autoplay?: boolean;
  autoplayInterval?: number;
  overlay?: boolean;
  overlayOpacity?: number;
  textAlign?: 'left' | 'center' | 'right';
  height?: 'full' | 'large' | 'medium';
}

export const ThemedHero = memo(function ThemedHero({
  slides,
  storeSlug,
  themeId,
  autoplay = true,
  autoplayInterval = 5000,
  overlay = true,
  overlayOpacity = 30,
  textAlign = 'center',
  height = 'large',
}: ThemedHeroProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (!autoplay || slides.length <= 1) return;
    const timer = setInterval(() => {
      goToSlide((currentSlide + 1) % slides.length);
    }, autoplayInterval);
    return () => clearInterval(timer);
  }, [autoplay, autoplayInterval, currentSlide, slides.length]);

  const goToSlide = (index: number) => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentSlide(index);
    setTimeout(() => setIsAnimating(false), 500);
  };

  const nextSlide = () => goToSlide((currentSlide + 1) % slides.length);
  const prevSlide = () => goToSlide((currentSlide - 1 + slides.length) % slides.length);

  const getButtonLink = (link: string) => {
    if (link.startsWith('/store/') || link.startsWith('http')) return link;
    return `/store/${storeSlug}${link.startsWith('/') ? link : `/${link}`}`;
  };

  // Theme-specific styling
  const getThemeStyles = () => {
    switch (themeId) {
      case 'fashion':
        return {
          title: 'text-4xl md:text-6xl lg:text-7xl font-bold tracking-tighter uppercase',
          subtitle: 'text-base md:text-lg font-light tracking-wider uppercase',
          primaryBtn: 'bg-background text-foreground hover:bg-background/90 rounded-none px-10 h-12',
          secondaryBtn: 'border-background text-background hover:bg-background hover:text-foreground rounded-none',
        };
      case 'cosmetics':
        return {
          title: 'text-4xl md:text-5xl lg:text-6xl font-normal',
          subtitle: 'text-base md:text-lg font-light',
          primaryBtn: 'bg-background text-foreground hover:bg-background/90 rounded-full px-8 h-11',
          secondaryBtn: 'border-background text-background hover:bg-background/10 rounded-full',
        };
      case 'electronics':
        return {
          title: 'text-3xl md:text-5xl lg:text-6xl font-bold',
          subtitle: 'text-sm md:text-base font-normal',
          primaryBtn: 'bg-accent text-accent-foreground hover:bg-accent/90 rounded px-8 h-11',
          secondaryBtn: 'border-background text-background hover:bg-background/10 rounded',
        };
      case 'food':
        return {
          title: 'text-4xl md:text-5xl lg:text-6xl font-bold',
          subtitle: 'text-base md:text-lg font-normal',
          primaryBtn: 'bg-accent text-accent-foreground hover:bg-accent/90 rounded-lg px-8 h-11',
          secondaryBtn: 'border-background text-background hover:bg-background/10 rounded-lg',
        };
      case 'health':
        return {
          title: 'text-4xl md:text-5xl lg:text-6xl font-light tracking-widest uppercase',
          subtitle: 'text-sm md:text-base font-light tracking-widest uppercase',
          primaryBtn: 'bg-background text-foreground hover:bg-background/90 rounded-none px-10 h-12',
          secondaryBtn: 'border-background text-background hover:bg-background/10 rounded-none',
        };
      case 'home':
        return {
          title: 'text-4xl md:text-5xl lg:text-6xl font-bold',
          subtitle: 'text-base md:text-lg font-normal',
          primaryBtn: 'bg-background text-foreground hover:bg-background/90 rounded-lg px-8 h-11',
          secondaryBtn: 'border-background text-background hover:bg-background/10 rounded-lg',
        };
      case 'toys':
        return {
          title: 'text-4xl md:text-5xl lg:text-6xl font-bold',
          subtitle: 'text-base md:text-lg font-medium',
          primaryBtn: 'bg-accent text-accent-foreground hover:bg-accent/90 rounded-full px-8 h-11',
          secondaryBtn: 'border-background text-background hover:bg-background/10 rounded-full',
        };
      default:
        return {
          title: 'text-4xl md:text-5xl lg:text-6xl font-bold',
          subtitle: 'text-base md:text-lg',
          primaryBtn: 'bg-background text-foreground hover:bg-background/90 px-8 h-11',
          secondaryBtn: 'border-background text-background hover:bg-background/10',
        };
    }
  };

  const styles = getThemeStyles();
  const heightClass = {
    full: 'h-screen',
    large: 'h-[80vh] min-h-[600px]',
    medium: 'h-[60vh] min-h-[450px]',
  };

  const alignClass = {
    left: 'items-start text-left',
    center: 'items-center text-center',
    right: 'items-end text-right',
  };

  if (!slides.length) return null;
  const slide = slides[currentSlide];

  return (
    <section className={cn('relative overflow-hidden', heightClass[height])}>
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center transition-transform duration-700"
        style={{ 
          backgroundImage: `url(${slide.image})`,
          transform: isAnimating ? 'scale(1.05)' : 'scale(1)',
        }}
      />

      {/* Overlay */}
      {overlay && (
        <div 
          className="absolute inset-0 bg-gradient-to-t from-foreground/60 to-foreground/20"
          style={{ opacity: overlayOpacity / 100 }}
        />
      )}

      {/* Content */}
      <div className={cn(
        'relative h-full flex flex-col justify-center px-4 container mx-auto',
        alignClass[textAlign]
      )}>
        <div 
          className={cn(
            'max-w-2xl transition-all duration-500',
            isAnimating ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'
          )}
        >
          <h1 
            className={cn(styles.title, 'text-background mb-4')}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {slide.title}
          </h1>
          <p className={cn(styles.subtitle, 'text-background/90 mb-8 max-w-lg', {
            'mx-auto': textAlign === 'center',
            'ml-auto': textAlign === 'right',
          })}>
            {slide.subtitle}
          </p>
          <div className={cn('flex gap-4 flex-wrap', {
            'justify-center': textAlign === 'center',
            'justify-end': textAlign === 'right',
          })}>
            <Button asChild size="lg" className={styles.primaryBtn}>
              <Link to={getButtonLink(slide.buttonLink)}>
                {slide.buttonText}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            {slide.secondaryButtonText && slide.secondaryButtonLink && (
              <Button asChild size="lg" variant="outline" className={styles.secondaryBtn}>
                <Link to={getButtonLink(slide.secondaryButtonLink)}>
                  {slide.secondaryButtonText}
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Arrows */}
      {slides.length > 1 && (
        <>
          <button
            onClick={prevSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-background/20 backdrop-blur-sm text-background hover:bg-background/30 transition-colors"
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-background/20 backdrop-blur-sm text-background hover:bg-background/30 transition-colors"
            aria-label="Next slide"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </>
      )}

      {/* Dots */}
      {slides.length > 1 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={cn(
                'h-2 rounded-full transition-all',
                index === currentSlide 
                  ? 'w-8 bg-background' 
                  : 'w-2 bg-background/50 hover:bg-background/70'
              )}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
});

export default ThemedHero;
