import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { ThemeConfig, ThemeId } from '@/lib/themes';
import { getDefaultBanner, getThemeDefaults } from '@/lib/themeBanners';

export interface AysumHeroGridProps {
  bannerUrl?: string;
  storeName: string;
  description?: string | null;
  theme: ThemeConfig;
  title?: string;
  subtitle?: string;
  ctaText?: string;
  height?: string;
  secondaryImages?: {
    topRight?: string;
    bottomMiddle?: string;
    farRight?: string;
  };
}

export function AysumHeroGrid({ 
  bannerUrl, 
  storeName, 
  description, 
  theme, 
  title, 
  subtitle, 
  ctaText, 
  height,
  secondaryImages 
}: AysumHeroGridProps) {
  const defaults = getThemeDefaults(theme.id as ThemeId);
  const defaultBanner = getDefaultBanner(theme.id as ThemeId);
  const mainBanner = bannerUrl || defaultBanner;
  
  const displayTitle = title || defaults.headline;
  const displaySubtitle = subtitle || defaults.tagline;
  const displayCta = ctaText || defaults.ctaText;

  // Different hero layouts based on theme style
  const renderHero = () => {
    switch (theme.heroStyle) {
      case 'split':
        return (
          <section className="bg-background">
            <div className="grid md:grid-cols-2 min-h-[70vh]">
              {/* Text Side */}
              <div className="flex items-center justify-center p-8 md:p-16 order-2 md:order-1">
                <div className="max-w-md">
                  <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-4">
                    {displaySubtitle}
                  </p>
                  <h1 
                    className="text-4xl md:text-5xl lg:text-6xl font-light leading-tight mb-6"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {displayTitle}
                  </h1>
                  <p className="text-muted-foreground mb-8 text-sm leading-relaxed">
                    {description || 'Discover our carefully curated collection designed to elevate your everyday.'}
                  </p>
                  <Button 
                    size="lg"
                    className="h-12 px-8 rounded-none text-xs uppercase tracking-[0.15em]"
                  >
                    {displayCta}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
              {/* Image Side */}
              <div 
                className="relative min-h-[50vh] md:min-h-full order-1 md:order-2"
                style={{ 
                  backgroundImage: `url(${mainBanner})`, 
                  backgroundSize: 'cover', 
                  backgroundPosition: 'center' 
                }}
              />
            </div>
          </section>
        );

      case 'minimal':
        return (
          <section className="bg-background py-16 md:py-24">
            <div className="container mx-auto px-4">
              <div className="max-w-3xl mx-auto text-center mb-12">
                <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-4">
                  {displaySubtitle}
                </p>
                <h1 
                  className="text-4xl md:text-5xl lg:text-6xl font-light leading-tight mb-6"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {displayTitle}
                </h1>
                <p className="text-muted-foreground text-sm mb-8 max-w-lg mx-auto">
                  {description || 'Discover our carefully curated collection.'}
                </p>
                <Button 
                  size="lg"
                  className="h-12 px-8 rounded-none text-xs uppercase tracking-[0.15em]"
                >
                  {displayCta}
                </Button>
              </div>
              <div 
                className="aspect-[21/9] rounded-sm overflow-hidden"
                style={{ 
                  backgroundImage: `url(${mainBanner})`, 
                  backgroundSize: 'cover', 
                  backgroundPosition: 'center' 
                }}
              />
            </div>
          </section>
        );

      case 'gradient':
        return (
          <section 
            className="relative min-h-[80vh] flex items-center"
            style={{ 
              backgroundImage: `url(${mainBanner})`, 
              backgroundSize: 'cover', 
              backgroundPosition: 'center' 
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/50 to-transparent" />
            <div className="container mx-auto px-4 relative z-10">
              <div className="max-w-lg">
                <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-4">
                  {displaySubtitle}
                </p>
                <h1 
                  className="text-4xl md:text-5xl lg:text-6xl font-light leading-tight mb-6"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {displayTitle}
                </h1>
                <p className="text-muted-foreground text-sm mb-8">
                  {description || 'Discover our carefully curated collection.'}
                </p>
                <Button 
                  size="lg"
                  className="h-12 px-8 text-xs uppercase tracking-[0.15em]"
                >
                  {displayCta}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          </section>
        );

      case 'pattern':
        return (
          <section className="relative min-h-[70vh] bg-secondary overflow-hidden">
            {/* Pattern overlay */}
            <div className="absolute inset-0 opacity-10">
              <div 
                className="absolute inset-0"
                style={{
                  backgroundImage: `radial-gradient(circle, currentColor 1px, transparent 1px)`,
                  backgroundSize: '30px 30px'
                }}
              />
            </div>
            <div className="container mx-auto px-4 h-full relative z-10 py-16">
              <div className="grid md:grid-cols-2 gap-8 h-full items-center">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-4">
                    {displaySubtitle}
                  </p>
                  <h1 
                    className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {displayTitle}
                  </h1>
                  <p className="text-muted-foreground mb-8 text-sm">
                    {description || 'Discover our carefully curated collection.'}
                  </p>
                  <Button 
                    size="lg"
                    className="h-12 px-8 text-xs uppercase tracking-[0.15em]"
                  >
                    {displayCta}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
                <div 
                  className="aspect-square rounded-lg overflow-hidden"
                  style={{ 
                    backgroundImage: `url(${mainBanner})`, 
                    backgroundSize: 'cover', 
                    backgroundPosition: 'center' 
                  }}
                />
              </div>
            </div>
          </section>
        );

      default:
        // Default full-width image hero
        return (
          <section 
            className="relative min-h-[70vh] flex items-end"
            style={{ 
              backgroundImage: `url(${mainBanner})`, 
              backgroundSize: 'cover', 
              backgroundPosition: 'center' 
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/20 to-transparent" />
            <div className="container mx-auto px-4 relative z-10 pb-16 md:pb-24">
              <div className="max-w-xl">
                <p className="text-xs uppercase tracking-[0.3em] text-white/80 mb-3">
                  {displaySubtitle}
                </p>
                <h1 
                  className="text-4xl md:text-5xl lg:text-6xl font-light text-white leading-tight mb-6"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {displayTitle}
                </h1>
                <Button 
                  size="lg"
                  variant="secondary"
                  className="h-12 px-8 rounded-none text-xs uppercase tracking-[0.15em] bg-white text-foreground hover:bg-white/90"
                >
                  {displayCta}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          </section>
        );
    }
  };

  return renderHero();
}
