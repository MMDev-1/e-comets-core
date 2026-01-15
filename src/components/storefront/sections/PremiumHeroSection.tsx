import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MerchantThemeConfig } from '@/lib/themeConfig';
import { cn } from '@/lib/utils';

interface HeroSlide {
  id: string;
  image: string;
  video?: string;
  title: string;
  subtitle?: string;
  ctaText?: string;
  ctaLink?: string;
  contentPosition?: 'left' | 'center' | 'right';
}

interface PremiumHeroSectionProps {
  slides?: HeroSlide[];
  defaultImage?: string;
  storeName: string;
  storeSlug: string;
  description?: string | null;
  themeConfig?: MerchantThemeConfig;
  // Legacy props
  title?: string;
  subtitle?: string;
  ctaText?: string;
  height?: string;
  overlayOpacity?: number;
  textAlign?: 'left' | 'center' | 'right';
  showCta?: boolean;
}

export function PremiumHeroSection({
  slides,
  defaultImage,
  storeName,
  storeSlug,
  description,
  themeConfig,
  title,
  subtitle,
  ctaText,
  height = 'large',
  overlayOpacity = 40,
  textAlign = 'center',
  showCta = true,
}: PremiumHeroSectionProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);

  const heroConfig = themeConfig?.hero;
  const heroStyle = heroConfig?.style || 'full-width';
  const heroHeight = heroConfig?.height || height;
  const contentPosition = heroConfig?.contentPosition || textAlign;
  const overlay = heroConfig?.overlayOpacity ?? overlayOpacity;

  // Default slides if none provided
  const heroSlides: HeroSlide[] = slides || [
    {
      id: '1',
      image: defaultImage || '/placeholder.svg',
      title: title || storeName,
      subtitle: subtitle || description || 'Discover our latest collection',
      ctaText: ctaText || 'Shop Now',
      ctaLink: `/store/${storeSlug}/products`,
      contentPosition,
    },
  ];

  // Auto-advance slides
  useEffect(() => {
    if (!isPlaying || heroSlides.length <= 1) return;
    
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    
    return () => clearInterval(interval);
  }, [isPlaying, heroSlides.length]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);

  const heightClasses = {
    small: 'h-[40vh] min-h-[320px]',
    medium: 'h-[60vh] min-h-[450px]',
    large: 'h-[80vh] min-h-[600px]',
    full: 'h-screen',
  };

  const positionClasses = {
    left: 'items-start text-left',
    center: 'items-center text-center',
    right: 'items-end text-right',
  };

  const slide = heroSlides[currentSlide];

  // Split Hero Style
  if (heroStyle === 'split') {
    return (
      <section className={cn(heightClasses[heroHeight as keyof typeof heightClasses], 'relative')}>
        <div className="absolute inset-0 grid lg:grid-cols-2">
          {/* Content Side */}
          <motion.div
            key={`content-${currentSlide}`}
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col justify-center px-8 lg:px-16 xl:px-24 bg-background z-10"
          >
            <div className="max-w-xl">
              {slide.subtitle && (
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-sm uppercase tracking-[0.3em] text-muted-foreground mb-4"
                >
                  {slide.subtitle}
                </motion.p>
              )}
              
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-display font-medium leading-[1.1] mb-6"
              >
                {slide.title}
              </motion.h1>
              
              {showCta && slide.ctaText && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <Button
                    asChild
                    size="lg"
                    className="mt-4 h-14 px-10 text-sm uppercase tracking-widest font-medium"
                  >
                    <Link to={slide.ctaLink || '#'}>{slide.ctaText}</Link>
                  </Button>
                </motion.div>
              )}
            </div>
          </motion.div>

          {/* Image Side */}
          <div className="relative overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={`image-${currentSlide}`}
                initial={{ opacity: 0, scale: 1.1 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                transition={{ duration: 0.8 }}
                className="absolute inset-0"
              >
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="w-full h-full object-cover"
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Slide Navigation */}
        {heroSlides.length > 1 && (
          <div className="absolute bottom-8 left-8 lg:left-16 xl:left-24 flex items-center gap-4 z-20">
            <button
              onClick={prevSlide}
              className="p-2 border border-border rounded-full hover:bg-muted transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              {heroSlides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  className={cn(
                    'h-1.5 rounded-full transition-all duration-300',
                    idx === currentSlide ? 'w-8 bg-foreground' : 'w-1.5 bg-muted-foreground/40'
                  )}
                />
              ))}
            </div>
            <button
              onClick={nextSlide}
              className="p-2 border border-border rounded-full hover:bg-muted transition-colors"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </section>
    );
  }

  // Full-width / Default Hero Style
  return (
    <section className={cn(heightClasses[heroHeight as keyof typeof heightClasses], 'relative overflow-hidden')}>
      {/* Background */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`bg-${currentSlide}`}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
          className="absolute inset-0"
        >
          {slide.video ? (
            <video
              autoPlay
              muted={!isVideoPlaying}
              loop
              playsInline
              className="w-full h-full object-cover"
            >
              <source src={slide.video} type="video/mp4" />
            </video>
          ) : (
            <img
              src={slide.image}
              alt={slide.title}
              className="w-full h-full object-cover"
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Overlay */}
      <div 
        className="absolute inset-0 bg-black"
        style={{ opacity: overlay / 100 }}
      />

      {/* Content */}
      <div className="absolute inset-0 flex items-center">
        <div className={cn(
          'container mx-auto px-4 flex flex-col',
          positionClasses[contentPosition as keyof typeof positionClasses]
        )}>
          <motion.div
            key={`content-${currentSlide}`}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className={cn(
              'max-w-3xl',
              contentPosition === 'center' && 'mx-auto'
            )}
          >
            {slide.subtitle && (
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-white/80 text-sm md:text-base uppercase tracking-[0.3em] mb-4"
              >
                {slide.subtitle}
              </motion.p>
            )}
            
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-white text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-display font-medium leading-[1.1] mb-6"
            >
              {slide.title}
            </motion.h1>
            
            {showCta && slide.ctaText && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="mt-4 h-14 px-10 text-sm uppercase tracking-widest font-medium border-white text-white bg-transparent hover:bg-white hover:text-foreground"
                >
                  <Link to={slide.ctaLink || '#'}>{slide.ctaText}</Link>
                </Button>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Slide Navigation */}
      {heroSlides.length > 1 && (
        <>
          {/* Arrow Buttons */}
          <button
            onClick={prevSlide}
            className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 p-3 bg-white/10 backdrop-blur-sm rounded-full text-white hover:bg-white/20 transition-colors"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 p-3 bg-white/10 backdrop-blur-sm rounded-full text-white hover:bg-white/20 transition-colors"
          >
            <ChevronRight className="h-6 w-6" />
          </button>

          {/* Dots & Controls */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-2 bg-white/10 backdrop-blur-sm rounded-full text-white hover:bg-white/20 transition-colors"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <div className="flex items-center gap-2">
              {heroSlides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  className={cn(
                    'h-1.5 rounded-full transition-all duration-300',
                    idx === currentSlide ? 'w-8 bg-white' : 'w-1.5 bg-white/40'
                  )}
                />
              ))}
            </div>
          </div>
        </>
      )}

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="absolute bottom-8 right-8 hidden lg:block"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="flex flex-col items-center gap-2 text-white/60"
        >
          <span className="text-xs uppercase tracking-widest">Scroll</span>
          <div className="w-px h-12 bg-white/30" />
        </motion.div>
      </motion.div>
    </section>
  );
}
