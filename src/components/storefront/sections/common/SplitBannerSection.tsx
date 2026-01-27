import { Link } from 'react-router-dom';
import { ThemeId } from '@/themes/types';
import { getThemeIdentity } from '@/themes/themeIdentity';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface SplitBannerSectionProps {
  banners: any[];
  storeSlug: string;
  themeId: ThemeId;
  settings?: Record<string, unknown>;
}

export function SplitBannerSection({ 
  banners, 
  storeSlug,
  themeId,
  settings = {}
}: SplitBannerSectionProps) {
  const slides = (settings.slides as Array<Record<string, unknown>>) || [];
  const displayBanners = slides.length > 0 
    ? slides.map(s => ({
        image: s.image || '',
        title: s.title || '',
        subtitle: s.subtitle || '',
        link: s.buttonLink || '/products',
      }))
    : banners;
    
  const identity = getThemeIdentity(themeId);

  return (
    <section className="py-8 px-4">
      <div className="container mx-auto">
        <div className="grid md:grid-cols-2 gap-4 md:gap-6">
          {displayBanners.slice(0, 2).map((banner, i) => (
            <Link 
              key={i}
              to={`/store/${storeSlug}${banner.link}`}
              className={cn(
                "relative aspect-[16/9] overflow-hidden group",
                identity.components.buttons.borderRadius === 'none' ? '' : 'rounded-lg'
              )}
            >
              <img 
                src={banner.image} 
                alt={banner.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                onError={(e) => { (e.target as HTMLImageElement).src = '/placeholder.svg'; }}
              />
              <div className="absolute inset-0 bg-foreground/30 group-hover:bg-foreground/40 transition-colors" />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6">
                <p className="text-background/80 text-sm mb-1">{banner.subtitle}</p>
                <h3 className="text-background text-2xl md:text-3xl font-bold mb-4" style={{ fontFamily: 'var(--font-display)' }}>
                  {banner.title}
                </h3>
                <Button variant="secondary" size="sm">
                  Shop Now
                </Button>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
