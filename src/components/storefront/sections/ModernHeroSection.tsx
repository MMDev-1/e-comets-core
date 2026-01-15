import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { ThemeConfig, ThemeId } from '@/lib/themes';
import { getDefaultBanner, getThemeDefaults } from '@/lib/themeBanners';
import { motion } from 'framer-motion';

export interface ModernHeroSectionProps {
  bannerUrl?: string;
  storeName: string;
  storeSlug: string;
  description?: string | null;
  theme: ThemeConfig;
  title?: string;
  subtitle?: string;
  ctaText?: string;
  height?: string;
  overlayOpacity?: number;
  textAlign?: 'left' | 'center' | 'right';
  showCta?: boolean;
}

export function ModernHeroSection({ 
  bannerUrl, 
  storeName, 
  storeSlug,
  description, 
  theme, 
  title, 
  subtitle, 
  ctaText,
  height = 'large',
  overlayOpacity = 50,
  textAlign = 'center',
  showCta = true,
}: ModernHeroSectionProps) {
  const defaults = getThemeDefaults(theme.id as ThemeId);
  const defaultBanner = getDefaultBanner(theme.id as ThemeId);
  const mainBanner = bannerUrl || defaultBanner;
  
  const displayTitle = title || defaults.headline;
  const displaySubtitle = subtitle || description || defaults.tagline;
  const displayCta = ctaText || defaults.ctaText;

  const getHeightClass = () => {
    switch (height) {
      case 'small': return 'h-[300px] md:h-[350px]';
      case 'medium': return 'h-[400px] md:h-[500px]';
      case 'large': return 'h-[500px] md:h-[600px] lg:h-[700px]';
      case 'full': return 'h-screen';
      default: return 'h-[500px] md:h-[600px] lg:h-[700px]';
    }
  };

  const getAlignmentClass = () => {
    switch (textAlign) {
      case 'left': return 'items-start text-left';
      case 'right': return 'items-end text-right';
      default: return 'items-center text-center';
    }
  };

  return (
    <section className="relative overflow-hidden bg-background">
      <div className={`relative ${getHeightClass()}`}>
        {/* Full-width Background Image */}
        <motion.div 
          className="absolute inset-0"
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        >
          <img 
            src={mainBanner} 
            alt={storeName}
            className="w-full h-full object-cover"
          />
        </motion.div>

        {/* Overlay Gradient */}
        <div 
          className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent"
          style={{ opacity: overlayOpacity / 100 }}
        />

        {/* Content */}
        <div className={`absolute inset-0 flex flex-col justify-end pb-16 md:pb-24 ${getAlignmentClass()}`}>
          <div className="container mx-auto px-4">
            <div className={`max-w-3xl ${textAlign === 'center' ? 'mx-auto' : textAlign === 'right' ? 'ml-auto' : ''}`}>
              {/* Animated Badge */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
              >
                <span 
                  className="inline-block px-4 py-1.5 bg-white/95 text-foreground text-xs font-semibold tracking-widest uppercase rounded-full mb-6 shadow-lg"
                >
                  {storeName}
                </span>
              </motion.div>

              {/* Main Headline */}
              <motion.h1 
                className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-white leading-[1.1] mb-6"
                style={{ fontFamily: 'var(--font-display)' }}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.7 }}
              >
                {displayTitle}
              </motion.h1>

              {/* Subtitle */}
              <motion.p 
                className="text-lg md:text-xl lg:text-2xl text-white/90 mb-8 max-w-2xl font-light"
                style={{ marginLeft: textAlign === 'center' ? 'auto' : undefined, marginRight: textAlign === 'center' ? 'auto' : undefined }}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.6 }}
              >
                {displaySubtitle}
              </motion.p>

              {/* CTA Button */}
              {showCta && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8, duration: 0.5 }}
                  className={textAlign === 'center' ? 'flex justify-center' : ''}
                >
                  <Link to={`/store/${storeSlug}/products`}>
                    <Button 
                      size="lg" 
                      className="bg-white text-foreground hover:bg-white/90 rounded-full px-10 h-14 text-base uppercase tracking-wider font-semibold shadow-2xl hover:shadow-xl transition-all duration-300 hover:scale-105"
                    >
                      {displayCta}
                      <ArrowRight className="ml-3 h-5 w-5" />
                    </Button>
                  </Link>
                </motion.div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Gradient Fade */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
      </div>
    </section>
  );
}
