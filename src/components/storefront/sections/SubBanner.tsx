import { Truck, RefreshCw, Shield, Clock, Headphones, CreditCard, Award, Heart } from 'lucide-react';
import { ThemeConfig } from '@/lib/themes';

interface SubBannerProps {
  theme: ThemeConfig;
}

// Theme-specific benefits
const themePerks: Record<string, { icon: typeof Truck; text: string }[]> = {
  cosmetics: [
    { icon: Truck, text: 'Free Shipping on $50+' },
    { icon: RefreshCw, text: '30-Day Returns' },
    { icon: Heart, text: 'Cruelty-Free Products' },
    { icon: Award, text: 'Authentic Brands' },
  ],
  electronics: [
    { icon: Truck, text: 'Same-Day Delivery' },
    { icon: Shield, text: '2-Year Warranty' },
    { icon: RefreshCw, text: '14-Day Returns' },
    { icon: Headphones, text: '24/7 Tech Support' },
  ],
  fashion: [
    { icon: Truck, text: 'Free Express Shipping' },
    { icon: RefreshCw, text: 'Easy 60-Day Returns' },
    { icon: CreditCard, text: 'Afterpay Available' },
    { icon: Award, text: 'Exclusive Members' },
  ],
  food: [
    { icon: Truck, text: 'Fresh Delivery Daily' },
    { icon: Clock, text: 'Same-Day Pickup' },
    { icon: Award, text: 'Quality Guaranteed' },
    { icon: Heart, text: 'Locally Sourced' },
  ],
  home: [
    { icon: Truck, text: 'Free Delivery on $99+' },
    { icon: RefreshCw, text: '90-Day Returns' },
    { icon: Shield, text: 'Quality Guarantee' },
    { icon: Headphones, text: 'Design Advice' },
  ],
  health: [
    { icon: Truck, text: 'Free Wellness Delivery' },
    { icon: Shield, text: 'Certified Products' },
    { icon: Heart, text: 'Organic Selection' },
    { icon: Headphones, text: 'Health Experts' },
  ],
  toys: [
    { icon: Truck, text: 'Fast & Free Shipping' },
    { icon: RefreshCw, text: 'Hassle-Free Returns' },
    { icon: Shield, text: 'Safety Certified' },
    { icon: Award, text: 'Gift Wrapping' },
  ],
};

export function SubBanner({ theme }: SubBannerProps) {
  const perks = themePerks[theme.id] || themePerks.fashion;

  return (
    <div
      className="border-y border-border/50"
      style={{
        backgroundColor: 'hsl(var(--muted) / 0.3)',
      }}
    >
      <div className="container mx-auto px-4">
        <div className="flex overflow-x-auto scrollbar-hide py-3 md:py-4 gap-6 md:gap-0 md:justify-between">
          {perks.map((perk, index) => (
            <div
              key={index}
              className="flex items-center gap-2 md:gap-3 whitespace-nowrap min-w-fit"
            >
              <div
                className="p-2 rounded-full"
                style={{
                  backgroundColor: 'hsl(var(--primary) / 0.1)',
                  color: 'hsl(var(--primary))',
                }}
              >
                <perk.icon className="h-4 w-4" />
              </div>
              <span className="text-sm font-medium text-foreground">
                {perk.text}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
