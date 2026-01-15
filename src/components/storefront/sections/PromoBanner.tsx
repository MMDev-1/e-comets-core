import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { ThemeConfig } from '@/lib/themes';

export interface PromoBannerProps {
  theme: ThemeConfig;
  headline?: string;
  subheadline?: string;
  ctaText?: string;
  bannerUrl?: string;
}

export function PromoBanner({ theme, headline, subheadline, ctaText, bannerUrl }: PromoBannerProps) {
  // Theme-specific default content
  const getDefaults = () => {
    switch (theme.id) {
      case 'cosmetics':
        return { headline: 'Glow Up Sale', subheadline: 'Up to 40% off selected beauty favorites', cta: 'Shop Sale' };
      case 'electronics':
        return { headline: 'Tech Week', subheadline: 'Save big on the latest gadgets', cta: 'Explore Deals' };
      case 'fashion':
        return { headline: 'New Season', subheadline: 'Discover the latest arrivals', cta: 'Shop New In' };
      case 'food':
        return { headline: 'Fresh Picks', subheadline: 'Seasonal ingredients at their best', cta: 'Order Now' };
      case 'home':
        return { headline: 'Refresh Your Space', subheadline: 'New designs for modern living', cta: 'Browse Collection' };
      case 'health':
        return { headline: 'Wellness Bundle', subheadline: 'Complete your self-care routine', cta: 'Shop Bundles' };
      case 'toys':
        return { headline: 'Play Time!', subheadline: 'New toys they\'ll love', cta: 'Shop Toys' };
      default:
        return { headline: 'Special Offer', subheadline: 'Limited time savings', cta: 'Shop Now' };
    }
  };

  const defaults = getDefaults();
  const displayHeadline = headline || defaults.headline;
  const displaySubheadline = subheadline || defaults.subheadline;
  const displayCta = ctaText || defaults.cta;

  if (bannerUrl) {
    // Image-based banner
    return (
      <section 
        className="relative min-h-[50vh] flex items-center"
        style={{ 
          backgroundImage: `url(${bannerUrl})`, 
          backgroundSize: 'cover', 
          backgroundPosition: 'center' 
        }}
      >
        <div className="absolute inset-0 bg-foreground/40" />
        <div className="container mx-auto px-4 relative z-10 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-white/80 mb-3">
            Limited Time
          </p>
          <h2 
            className="text-3xl md:text-4xl lg:text-5xl font-light text-white mb-4"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {displayHeadline}
          </h2>
          <p className="text-white/80 text-sm mb-6 max-w-md mx-auto">
            {displaySubheadline}
          </p>
          <Button 
            size="lg"
            variant="secondary"
            className="h-12 px-8 rounded-none text-xs uppercase tracking-[0.15em] bg-white text-foreground hover:bg-white/90"
          >
            {displayCta}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </section>
    );
  }

  // Color-based banner
  return (
    <section className="bg-primary text-primary-foreground py-16 md:py-24">
      <div className="container mx-auto px-4 text-center">
        <p className="text-xs uppercase tracking-[0.3em] opacity-80 mb-3">
          Limited Time
        </p>
        <h2 
          className="text-3xl md:text-4xl lg:text-5xl font-light mb-4"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {displayHeadline}
        </h2>
        <p className="opacity-80 text-sm mb-6 max-w-md mx-auto">
          {displaySubheadline}
        </p>
        <Button 
          size="lg"
          variant="secondary"
          className="h-12 px-8 rounded-none text-xs uppercase tracking-[0.15em]"
        >
          {displayCta}
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </section>
  );
}
