import { Shield, Truck, RefreshCw, CreditCard, Lock, Award, Leaf, Clock, Headphones } from 'lucide-react';
import { ThemeConfig } from '@/lib/themes';
import { type LucideIcon } from 'lucide-react';

export interface TrustBadge {
  icon: LucideIcon;
  title: string;
  desc: string;
  enabled: boolean;
}

export interface TrustBadgesSectionProps {
  theme: ThemeConfig;
  badges?: TrustBadge[];
  storeSettings?: {
    trustBadges?: {
      freeShipping?: boolean;
      easyReturns?: boolean;
      secureCheckout?: boolean;
      qualityGuaranteed?: boolean;
      customBadges?: { icon: string; title: string; desc: string }[];
    };
  };
}

const defaultIcons: Record<string, LucideIcon> = {
  Shield,
  Truck,
  RefreshCw,
  CreditCard,
  Lock,
  Award,
  Leaf,
  Clock,
  Headphones,
};

export function TrustBadgesSection({ theme, badges, storeSettings }: TrustBadgesSectionProps) {
  // If store settings are provided, use them to control badges
  const settings = storeSettings?.trustBadges;
  
  // Default trust badges based on theme
  const getDefaultBadges = (): TrustBadge[] => {
    const baseBadges: TrustBadge[] = [
      { icon: Truck, title: 'Free Shipping', desc: 'On qualifying orders', enabled: settings?.freeShipping !== false },
      { icon: RefreshCw, title: 'Easy Returns', desc: '30-day policy', enabled: settings?.easyReturns !== false },
      { icon: Lock, title: 'Secure Checkout', desc: 'Protected payment', enabled: settings?.secureCheckout !== false },
      { icon: Award, title: 'Quality Guaranteed', desc: 'Premium products', enabled: settings?.qualityGuaranteed !== false },
    ];
    
    return baseBadges;
  };

  // Use provided badges or defaults
  const trustBadges = badges || getDefaultBadges();
  
  // Filter only enabled badges
  const enabledBadges = trustBadges.filter(badge => badge.enabled !== false);
  
  // Don't render section if no badges are enabled
  if (enabledBadges.length === 0) {
    return null;
  }

  return (
    <section className="py-12 md:py-16 bg-muted/50 border-y border-border">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {enabledBadges.map((badge, index) => {
            const Icon = badge.icon;
            return (
              <div key={index} className="text-center">
                <div className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-background border border-border mb-4">
                  <Icon className="h-6 w-6 text-foreground" />
                </div>
                <h4 className="text-sm font-medium text-foreground mb-1">
                  {badge.title}
                </h4>
                <p className="text-xs text-muted-foreground">
                  {badge.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
