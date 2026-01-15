import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ThemeConfig } from '@/lib/themes';
import { motion } from 'framer-motion';

interface PortoHeroSectionProps {
  bannerUrl: string;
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
  showDiscountBadge?: boolean;
  discountText?: string;
}

export function PortoHeroSection({
  bannerUrl,
  storeName,
  storeSlug,
  description,
  theme,
  title,
  subtitle,
  ctaText = 'Shop Now',
  height = 'large',
  overlayOpacity = 40,
  textAlign = 'left',
  showCta = true,
  showDiscountBadge = true,
  discountText = '30% OFF if you spend $100 or more!'
}: PortoHeroSectionProps) {
  
  const heightClasses = {
    small: 'min-h-[300px] md:min-h-[400px]',
    medium: 'min-h-[400px] md:min-h-[500px]',
    large: 'min-h-[500px] md:min-h-[700px]',
    full: 'min-h-screen'
  };

  const alignmentClasses = {
    left: 'items-start text-left',
    center: 'items-center text-center',
    right: 'items-end text-right'
  };

  // Split title into parts for styling
  const titleParts = (title || 'Power Your Training').split(' ');
  const middleIndex = Math.floor(titleParts.length / 2);

  return (
    <section className={`relative w-full ${heightClasses[height as keyof typeof heightClasses] || heightClasses.large} overflow-hidden`}>
      {/* Background Image */}
      <div className="absolute inset-0">
        <img 
          src={bannerUrl} 
          alt={storeName}
          className="w-full h-full object-cover object-center"
        />
        {/* Gradient Overlay */}
        <div 
          className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent"
          style={{ opacity: overlayOpacity / 100 }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 h-full flex flex-col justify-center py-12">
        <div className={`flex flex-col ${alignmentClasses[textAlign]} max-w-4xl ${textAlign === 'center' ? 'mx-auto' : textAlign === 'right' ? 'ml-auto' : ''}`}>
          {/* Subtitle - Explore Best Sellers style */}
          <motion.p
            className="text-white/90 text-sm md:text-base tracking-widest uppercase mb-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            {subtitle || 'Explore Best Sellers'}
          </motion.p>

          {/* Main Title - Large Typography */}
          <motion.h1
            className="text-white font-bold tracking-tighter leading-none mb-4"
            style={{ 
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(3rem, 12vw, 10rem)'
            }}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            {titleParts.map((word, index) => (
              <span 
                key={index}
                className={index === middleIndex ? 'text-white/40' : ''}
              >
                {word}{' '}
              </span>
            ))}
          </motion.h1>

          {/* Tagline */}
          <motion.p
            className="text-white/80 text-lg md:text-2xl font-light mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            {description || 'Boost Performance'}
          </motion.p>

          {/* CTA Button */}
          {showCta && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              <Button 
                asChild 
                size="lg"
                className="rounded-none bg-white text-black hover:bg-white/90 px-10 py-6 text-sm font-semibold uppercase tracking-wider"
              >
                <Link to={`/store/${storeSlug}/products`}>
                  {ctaText}
                </Link>
              </Button>
            </motion.div>
          )}
        </div>
      </div>

      {/* Circular Discount Badge */}
      {showDiscountBadge && discountText && (
        <motion.div 
          className="absolute bottom-8 right-8 md:bottom-16 md:right-16"
          initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
        >
          <div 
            className="w-32 h-32 md:w-40 md:h-40 rounded-full border-2 border-dashed border-primary/60 flex items-center justify-center p-4 backdrop-blur-sm"
            style={{ background: 'rgba(255,255,255,0.1)' }}
          >
            <div className="text-center">
              <p className="text-white text-[10px] md:text-xs uppercase tracking-wider opacity-70">since 1995</p>
              <p className="text-white text-[10px] md:text-xs uppercase tracking-wider my-1 font-semibold">high quality certified</p>
              <p className="text-primary text-xs md:text-sm font-bold">{discountText}</p>
            </div>
          </div>
        </motion.div>
      )}
    </section>
  );
}
