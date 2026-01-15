import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowRight, Search, Sparkles, Play } from 'lucide-react';
import { ThemeConfig } from '@/lib/themes';

interface HeroSectionProps {
  bannerUrl: string;
  storeName: string;
  description: string | null;
  headline: string;
  tagline: string;
  ctaText: string;
  theme: ThemeConfig;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export function HeroSection({
  bannerUrl,
  storeName,
  description,
  headline,
  tagline,
  ctaText,
  theme,
  searchQuery,
  onSearchChange,
}: HeroSectionProps) {
  const getHeroStyles = () => {
    switch (theme.heroStyle) {
      case 'gradient':
        return 'bg-gradient-to-br from-primary/20 via-background to-accent/10';
      case 'pattern':
        return 'bg-background [background-image:radial-gradient(hsl(var(--primary)/0.15)_1px,transparent_1px)] [background-size:20px_20px]';
      case 'solid':
        return 'bg-muted';
      default:
        return '';
    }
  };

  const getOverlayStyles = () => {
    switch (theme.id) {
      case 'cosmetics':
        return 'bg-gradient-to-t from-background via-background/70 to-primary/10';
      case 'electronics':
        return 'bg-gradient-to-r from-background via-background/80 to-transparent';
      case 'fashion':
        return 'bg-gradient-to-t from-background via-background/50 to-transparent';
      case 'food':
        return 'bg-gradient-to-t from-background via-background/60 to-accent/10';
      case 'home':
        return 'bg-gradient-to-t from-background via-background/40 to-transparent';
      case 'health':
        return 'bg-gradient-to-br from-primary/20 via-background/80 to-background';
      case 'toys':
        return 'bg-gradient-to-t from-background via-accent/20 to-primary/10';
      default:
        return 'bg-gradient-to-t from-background via-background/60 to-transparent';
    }
  };

  const getContentStyles = () => {
    switch (theme.id) {
      case 'cosmetics':
        return 'items-center text-center';
      case 'electronics':
        return 'items-start text-left';
      case 'fashion':
        return 'items-center text-center';
      case 'food':
        return 'items-start text-left';
      case 'home':
        return 'items-center text-center';
      case 'health':
        return 'items-center text-center';
      case 'toys':
        return 'items-start text-left';
      default:
        return 'items-end text-left';
    }
  };

  const getDecorations = () => {
    switch (theme.id) {
      case 'cosmetics':
        return (
          <>
            <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl" />
            <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/30 rounded-full blur-3xl" />
          </>
        );
      case 'electronics':
        return (
          <>
            <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--primary)/0.1)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--primary)/0.1)_1px,transparent_1px)] bg-[size:40px_40px]" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[100px]" />
          </>
        );
      case 'toys':
        return (
          <>
            <div className="absolute top-10 left-20 w-32 h-32 bg-accent/40 rounded-full blur-2xl animate-pulse" />
            <div className="absolute top-40 right-20 w-24 h-24 bg-primary/30 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '1s' }} />
            <div className="absolute bottom-20 left-1/3 w-20 h-20 bg-secondary/50 rounded-full blur-xl animate-pulse" style={{ animationDelay: '0.5s' }} />
          </>
        );
      default:
        return null;
    }
  };

  return (
    <section className={`relative overflow-hidden ${getHeroStyles()}`}>
      {getDecorations()}
      <div className="relative h-[450px] md:h-[550px] lg:h-[600px]">
        <img 
          src={bannerUrl} 
          alt="" 
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className={`absolute inset-0 ${getOverlayStyles()}`} />
        
        <div className={`absolute inset-0 flex flex-col justify-center ${getContentStyles()}`}>
          <div className="container mx-auto px-4">
            <div className={`max-w-2xl ${theme.id === 'cosmetics' || theme.id === 'fashion' || theme.id === 'home' || theme.id === 'health' ? 'mx-auto' : ''}`}>
              {/* Badge */}
              {theme.id === 'electronics' && (
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 mb-6">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium text-primary">New Arrivals</span>
                </div>
              )}
              
              {theme.id === 'toys' && (
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent text-accent-foreground mb-6 animate-bounce">
                  <span className="text-lg">🎉</span>
                  <span className="text-sm font-bold">Limited Time Deals!</span>
                </div>
              )}

              <h1 
                className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-4 leading-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {description ? storeName : headline}
              </h1>
              
              <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-xl">
                {description || tagline}
              </p>

              {/* Theme-specific CTA area */}
              {theme.id === 'electronics' ? (
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button size="lg" className="text-base group">
                    <Play className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform" />
                    Watch Demo
                  </Button>
                  <Button variant="outline" size="lg" className="text-base backdrop-blur-sm">
                    {ctaText}
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </div>
              ) : theme.id === 'health' ? (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                    <Input 
                      placeholder="Enter your email"
                      className="h-12 bg-card/80 backdrop-blur-sm"
                    />
                    <Button size="lg" className="text-base whitespace-nowrap">
                      Start Free Trial
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    ✓ 30-day free trial • ✓ No credit card required
                  </p>
                </div>
              ) : (
                <div className="flex flex-wrap gap-3 justify-center sm:justify-start">
                  <Button size="lg" className="text-base">
                    {ctaText}
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                  <Button variant="outline" size="lg" className="text-base backdrop-blur-sm bg-card/50">
                    Browse All
                  </Button>
                </div>
              )}

              {/* Search bar for some themes */}
              {(theme.id === 'food' || theme.id === 'home') && (
                <div className="relative mt-8 max-w-md">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="pl-12 h-14 text-base bg-card/90 backdrop-blur-sm border-border/50 shadow-lg"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
