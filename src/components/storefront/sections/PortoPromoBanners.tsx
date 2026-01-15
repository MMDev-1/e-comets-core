import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ThemeConfig } from '@/lib/themes';
import { motion } from 'framer-motion';

interface PromoBanner {
  id: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaUrl: string;
  imageUrl?: string;
  backgroundColor?: string;
}

interface PortoPromoBannersProps {
  banners?: PromoBanner[];
  storeSlug: string;
  theme: ThemeConfig;
}

export function PortoPromoBanners({
  banners,
  storeSlug,
  theme
}: PortoPromoBannersProps) {
  // Default banners if none provided
  const defaultBanners: PromoBanner[] = [
    {
      id: '1',
      title: 'Save Up Today',
      subtitle: 'Train with Confidence',
      ctaText: 'Shop Now',
      ctaUrl: `/store/${storeSlug}/products`,
      backgroundColor: 'bg-gradient-to-br from-rose-100 to-rose-50'
    },
    {
      id: '2',
      title: 'Exclusive Online Sale',
      subtitle: 'Move in Comfort',
      ctaText: 'Shop Now',
      ctaUrl: `/store/${storeSlug}/products`,
      backgroundColor: 'bg-gradient-to-br from-slate-100 to-slate-50'
    },
    {
      id: '3',
      title: 'Up to 50%',
      subtitle: 'Performance Gear',
      ctaText: 'Shop Now',
      ctaUrl: `/store/${storeSlug}/products`,
      backgroundColor: 'bg-gradient-to-br from-emerald-100 to-emerald-50'
    }
  ];

  const displayBanners = banners || defaultBanners;

  return (
    <section className="py-8 md:py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          {displayBanners.map((banner, index) => (
            <motion.div
              key={banner.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <Link 
                to={banner.ctaUrl}
                className={`block relative overflow-hidden rounded-lg ${banner.backgroundColor || 'bg-muted'} group aspect-[4/3] md:aspect-[3/4]`}
              >
                {banner.imageUrl && (
                  <img 
                    src={banner.imageUrl} 
                    alt={banner.title}
                    className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-60 transition-opacity"
                  />
                )}
                
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6">
                  <p className="text-foreground/70 text-sm uppercase tracking-wider mb-1">
                    {banner.subtitle}
                  </p>
                  <h3 
                    className="text-foreground text-2xl md:text-3xl font-bold mb-4"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {banner.title}
                  </h3>
                  <span className="text-sm font-medium text-foreground underline underline-offset-4 group-hover:text-primary transition-colors">
                    {banner.ctaText}
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
