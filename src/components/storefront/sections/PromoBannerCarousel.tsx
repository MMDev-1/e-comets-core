import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface PromoBanner {
  id: string;
  title: string;
  subtitle: string | null;
  image_url: string | null;
  link_url: string | null;
  link_text: string | null;
  background_color: string;
  text_color: string;
}

interface PromoBannerCarouselProps {
  banners: PromoBanner[];
  storeSlug: string;
}

export function PromoBannerCarousel({ banners, storeSlug }: PromoBannerCarouselProps) {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;
    
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [banners.length]);

  if (banners.length === 0) return null;

  const currentBanner = banners[currentIndex];

  const goTo = (index: number) => {
    setCurrentIndex(index);
  };

  const goNext = () => {
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  };

  const goPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const handleClick = () => {
    if (currentBanner.link_url) {
      if (currentBanner.link_url.startsWith('http')) {
        window.open(currentBanner.link_url, '_blank');
      } else {
        navigate(`/store/${storeSlug}${currentBanner.link_url}`);
      }
    }
  };

  return (
    <section className="relative overflow-hidden">
      <div 
        className="relative h-[120px] md:h-[160px] transition-all duration-500 cursor-pointer"
        style={{ 
          backgroundColor: currentBanner.background_color,
          color: currentBanner.text_color 
        }}
        onClick={handleClick}
      >
        {/* Background Image */}
        {currentBanner.image_url && (
          <img 
            src={currentBanner.image_url} 
            alt="" 
            className="absolute inset-0 w-full h-full object-cover opacity-40"
          />
        )}

        {/* Content */}
        <div className="relative z-10 h-full flex items-center justify-center">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-center gap-4 md:gap-8">
              <div className="text-center">
                <h2 
                  className="text-xl md:text-3xl font-bold mb-1 md:mb-2"
                  style={{ color: currentBanner.text_color }}
                >
                  {currentBanner.title}
                </h2>
                {currentBanner.subtitle && (
                  <p 
                    className="text-sm md:text-lg opacity-90"
                    style={{ color: currentBanner.text_color }}
                  >
                    {currentBanner.subtitle}
                  </p>
                )}
              </div>
              
              {currentBanner.link_text && (
                <Button 
                  variant="secondary"
                  className="hidden md:flex whitespace-nowrap"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClick();
                  }}
                >
                  {currentBanner.link_text}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Navigation Arrows */}
        {banners.length > 1 && (
          <>
            <button 
              onClick={(e) => { e.stopPropagation(); goPrev(); }}
              className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-background/20 hover:bg-background/40 transition-colors"
              style={{ color: currentBanner.text_color }}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); goNext(); }}
              className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-background/20 hover:bg-background/40 transition-colors"
              style={{ color: currentBanner.text_color }}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        {/* Dots */}
        {banners.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
            {banners.map((_, index) => (
              <button
                key={index}
                onClick={(e) => { e.stopPropagation(); goTo(index); }}
                className={`w-2 h-2 rounded-full transition-all ${
                  index === currentIndex 
                    ? 'bg-current w-6' 
                    : 'bg-current/40 hover:bg-current/60'
                }`}
                style={{ color: currentBanner.text_color }}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
