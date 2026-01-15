import { Truck, Shield, RefreshCw, Headphones, Gift, Leaf, Sparkles, Zap, Clock, Award, CreditCard } from 'lucide-react';
import { ThemeConfig } from '@/lib/themes';
import { type LucideIcon } from 'lucide-react';

export interface AysumInfoBarProps {
  theme: ThemeConfig;
  items?: string[];
}

interface InfoItem {
  icon: LucideIcon;
  text: string;
}

export function AysumInfoBar({ theme, items }: AysumInfoBarProps) {
  // Theme-specific info items with proper typing
  const getDefaultItems = (): InfoItem[] => {
    switch (theme.id) {
      case 'cosmetics':
        return [
          { icon: Gift, text: 'Complimentary Samples' },
          { icon: Truck, text: 'Free Shipping $75+' },
          { icon: Sparkles, text: 'Clean Beauty' },
          { icon: RefreshCw, text: '30-Day Returns' },
        ];
      case 'electronics':
        return [
          { icon: Truck, text: 'Free Express Shipping' },
          { icon: Shield, text: '2-Year Warranty' },
          { icon: Zap, text: 'Next Day Delivery' },
          { icon: Headphones, text: 'Expert Support' },
        ];
      case 'fashion':
        return [
          { icon: Truck, text: 'Free Worldwide Shipping' },
          { icon: RefreshCw, text: 'Easy Returns' },
          { icon: Shield, text: 'Secure Checkout' },
          { icon: Award, text: 'Premium Quality' },
        ];
      case 'food':
        return [
          { icon: Truck, text: 'Fresh Delivery' },
          { icon: Leaf, text: 'Organic Selection' },
          { icon: Shield, text: 'Quality Guaranteed' },
          { icon: Clock, text: 'Same-Day Delivery' },
        ];
      case 'home':
        return [
          { icon: Truck, text: 'White Glove Delivery' },
          { icon: RefreshCw, text: '100-Day Trial' },
          { icon: Leaf, text: 'Sustainable Materials' },
          { icon: Headphones, text: 'Design Consultation' },
        ];
      case 'health':
        return [
          { icon: Truck, text: 'Discreet Packaging' },
          { icon: Leaf, text: 'Clean Ingredients' },
          { icon: Shield, text: 'Science-Backed' },
          { icon: RefreshCw, text: 'Subscription Savings' },
        ];
      case 'toys':
        return [
          { icon: Truck, text: 'Fast Shipping' },
          { icon: Gift, text: 'Gift Wrapping' },
          { icon: Shield, text: 'Safety Tested' },
          { icon: RefreshCw, text: 'Easy Returns' },
        ];
      default:
        return [
          { icon: Truck, text: 'Free Shipping' },
          { icon: RefreshCw, text: 'Easy Returns' },
          { icon: CreditCard, text: 'Secure Payment' },
          { icon: Headphones, text: '24/7 Support' },
        ];
    }
  };

  const infoItems = getDefaultItems();

  return (
    <section className="py-8 md:py-10 bg-secondary/50 border-y border-border">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
          {infoItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <div key={index} className="flex flex-col items-center text-center gap-3">
                <div className="h-10 w-10 rounded-full bg-background border border-border flex items-center justify-center">
                  <Icon className="h-4 w-4 text-foreground" />
                </div>
                <span className="text-xs font-medium uppercase tracking-[0.1em] text-foreground">
                  {item.text}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
