// High-Converting Promotional Banners
import { memo, useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ThemeId } from '@/themes/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowRight, Clock, Gift, Percent, Truck, X } from 'lucide-react';
import { cn } from '@/lib/utils';

// Announcement Bar - Top of page
interface AnnouncementBarProps {
  messages: string[];
  themeId: ThemeId;
  dismissible?: boolean;
  rotating?: boolean;
  rotationInterval?: number;
}

export const AnnouncementBar = memo(function AnnouncementBar({
  messages,
  themeId,
  dismissible = false,
  rotating = true,
  rotationInterval = 4000,
}: AnnouncementBarProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!rotating || messages.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % messages.length);
    }, rotationInterval);
    return () => clearInterval(timer);
  }, [rotating, messages.length, rotationInterval]);

  if (dismissed || !messages.length) return null;

  return (
    <div className="relative bg-foreground text-background text-center py-2.5 px-4">
      <div className="container mx-auto flex items-center justify-center">
        <p className="text-xs sm:text-sm font-medium tracking-wide">
          {messages[currentIndex]}
        </p>
      </div>
      {dismissible && (
        <button
          onClick={() => setDismissed(true)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-background/70 hover:text-background"
          aria-label="Dismiss"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
});

// Countdown Timer Banner
interface CountdownBannerProps {
  title: string;
  endDate: Date;
  storeSlug: string;
  themeId: ThemeId;
  backgroundImage?: string;
  discountCode?: string;
  buttonText?: string;
  buttonLink?: string;
}

export const CountdownBanner = memo(function CountdownBanner({
  title,
  endDate,
  storeSlug,
  themeId,
  backgroundImage,
  discountCode,
  buttonText = 'Shop Now',
  buttonLink = '/products',
}: CountdownBannerProps) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = endDate.getTime() - Date.now();
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / (1000 * 60)) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      }
    };
    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [endDate]);

  const link = buttonLink.startsWith('/store/') ? buttonLink : `/store/${storeSlug}${buttonLink}`;

  return (
    <section 
      className="relative py-12 md:py-16 px-4 overflow-hidden"
      style={backgroundImage ? { backgroundImage: `url(${backgroundImage})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}
    >
      {backgroundImage && <div className="absolute inset-0 bg-foreground/60" />}
      <div className={cn(
        'relative container mx-auto text-center',
        backgroundImage ? 'text-background' : ''
      )}>
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
          <Clock className="h-4 w-4" />
          Limited Time Offer
        </div>
        <h2 
          className="text-3xl md:text-4xl font-bold mb-6"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {title}
        </h2>

        {/* Countdown */}
        <div className="flex justify-center gap-4 md:gap-6 mb-8">
          {[
            { value: timeLeft.days, label: 'Days' },
            { value: timeLeft.hours, label: 'Hours' },
            { value: timeLeft.minutes, label: 'Minutes' },
            { value: timeLeft.seconds, label: 'Seconds' },
          ].map((item, i) => (
            <div key={i} className="text-center">
              <div className={cn(
                'w-16 md:w-20 h-16 md:h-20 flex items-center justify-center rounded-lg text-2xl md:text-3xl font-bold',
                backgroundImage ? 'bg-background/20 backdrop-blur-sm' : 'bg-muted'
              )}>
                {String(item.value).padStart(2, '0')}
              </div>
              <p className="text-xs mt-2 text-muted-foreground">{item.label}</p>
            </div>
          ))}
        </div>

        {/* Discount Code */}
        {discountCode && (
          <div className="inline-flex items-center gap-3 px-4 py-2 bg-accent/10 rounded-lg mb-6">
            <Gift className="h-5 w-5 text-accent" />
            <span className="text-sm">Use code:</span>
            <code className="font-mono font-bold text-accent">{discountCode}</code>
          </div>
        )}

        <Button asChild size="lg" className="px-8">
          <Link to={link}>
            {buttonText}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    </section>
  );
});

// Newsletter Signup Banner
interface NewsletterBannerProps {
  title?: string;
  subtitle?: string;
  themeId: ThemeId;
  incentive?: string;
  compact?: boolean;
}

export const NewsletterBanner = memo(function NewsletterBanner({
  title = 'Join Our Newsletter',
  subtitle = 'Subscribe for exclusive offers, early access, and style inspiration.',
  themeId,
  incentive = '15% off your first order',
  compact = false,
}: NewsletterBannerProps) {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubmitted(true);
      // Would integrate with actual newsletter service
    }
  };

  if (compact) {
    return (
      <section className="py-8 px-4 bg-muted">
        <div className="container mx-auto">
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Percent className="h-4 w-4" />
              <span>Get {incentive}</span>
            </div>
            {!submitted ? (
              <>
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="max-w-xs"
                  required
                />
                <Button type="submit">Subscribe</Button>
              </>
            ) : (
              <p className="text-primary font-medium">Thanks for subscribing!</p>
            )}
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 md:py-20 px-4 bg-muted">
      <div className="container mx-auto max-w-2xl text-center">
        {incentive && (
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary text-primary-foreground text-sm font-medium mb-4">
            <Gift className="h-4 w-4" />
            {incentive}
          </div>
        )}
        <h2 
          className="text-3xl md:text-4xl font-bold mb-4"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {title}
        </h2>
        <p className="text-muted-foreground mb-8 max-w-md mx-auto">
          {subtitle}
        </p>
        {!submitted ? (
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <Input
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1"
              required
            />
            <Button type="submit" className="px-8">
              Subscribe
            </Button>
          </form>
        ) : (
          <div className="bg-success/10 text-success py-3 px-4 rounded-lg inline-flex items-center gap-2">
            <Gift className="h-5 w-5" />
            Thanks! Check your email for your discount code.
          </div>
        )}
        <p className="text-xs text-muted-foreground mt-4">
          By subscribing, you agree to receive marketing emails. Unsubscribe anytime.
        </p>
      </div>
    </section>
  );
});

// Trust Badges Bar
interface TrustBadgesBarProps {
  badges: { icon: string; label: string; description?: string }[];
  themeId: ThemeId;
}

const iconMap: Record<string, React.ReactNode> = {
  Truck: <Truck className="h-5 w-5" />,
  Gift: <Gift className="h-5 w-5" />,
  Percent: <Percent className="h-5 w-5" />,
  Clock: <Clock className="h-5 w-5" />,
};

export const TrustBadgesBar = memo(function TrustBadgesBar({
  badges,
  themeId,
}: TrustBadgesBarProps) {
  return (
    <section className="py-8 border-y border-border bg-card">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {badges.map((badge, index) => (
            <div key={index} className="flex items-center gap-3 justify-center">
              <div className="text-primary">
                {iconMap[badge.icon] || <Gift className="h-5 w-5" />}
              </div>
              <div>
                <p className="text-sm font-semibold">{badge.label}</p>
                {badge.description && (
                  <p className="text-xs text-muted-foreground">{badge.description}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});

// Split Banner (Two images side by side)
interface SplitBannerProps {
  banners: {
    title: string;
    subtitle?: string;
    image: string;
    link: string;
  }[];
  storeSlug: string;
  themeId: ThemeId;
}

export const SplitBanner = memo(function SplitBanner({
  banners,
  storeSlug,
  themeId,
}: SplitBannerProps) {
  return (
    <section className="grid md:grid-cols-2 gap-px bg-border">
      {banners.slice(0, 2).map((banner, index) => {
        const link = banner.link.startsWith('/store/') 
          ? banner.link 
          : `/store/${storeSlug}${banner.link}`;
        
        return (
          <Link 
            key={index}
            to={link}
            className="relative aspect-[4/5] md:aspect-[4/3] lg:aspect-[16/9] overflow-hidden group"
          >
            <img 
              src={banner.image} 
              alt={banner.title}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/20 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
              {banner.subtitle && (
                <p className="text-background/80 text-xs md:text-sm uppercase tracking-wider mb-1">
                  {banner.subtitle}
                </p>
              )}
              <h3 
                className="text-background text-2xl md:text-3xl font-bold"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {banner.title}
              </h3>
              <span className="inline-flex items-center gap-1 text-background text-sm font-medium mt-3 group-hover:underline">
                Shop Now
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        );
      })}
    </section>
  );
});
