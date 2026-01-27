import { Link } from 'react-router-dom';
import { ThemeId } from '@/themes/types';

interface SplitHeroSectionProps {
  banners: any[];
  storeSlug: string;
  themeId: ThemeId;
  settings?: Record<string, unknown>;
}

export function SplitHeroSection({ 
  banners, 
  storeSlug,
  themeId,
  settings = {}
}: SplitHeroSectionProps) {
  const slides = (settings.slides as Array<Record<string, unknown>>) || [];
  const displayBanners = slides.length > 0 
    ? slides.map(s => ({
        image: s.image || '',
        title: s.title || '',
        subtitle: s.subtitle || '',
        link: s.buttonLink || '/products',
      }))
    : banners;

  return (
    <section className="grid md:grid-cols-2 gap-px bg-border">
      {displayBanners.slice(0, 2).map((banner, i) => (
        <Link 
          key={i}
          to={`/store/${storeSlug}${banner.link}`}
          className="relative aspect-[4/5] md:aspect-auto md:h-[70vh] overflow-hidden group"
        >
          <img 
            src={banner.image} 
            alt={banner.title}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            onError={(e) => { (e.target as HTMLImageElement).src = '/placeholder.svg'; }}
          />
          <div className="absolute inset-0 bg-foreground/20 group-hover:bg-foreground/30 transition-colors" />
          <div className="absolute bottom-0 left-0 right-0 p-8">
            <p className="text-background/80 text-sm mb-1">{banner.subtitle}</p>
            <h2 className="text-background text-3xl md:text-4xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
              {banner.title}
            </h2>
          </div>
        </Link>
      ))}
    </section>
  );
}
