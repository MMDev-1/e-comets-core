// Trust Badges Section
// Shipping, returns, security, support guarantees

import React from 'react';
import { Truck, RotateCcw, Shield, Headphones, Award, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TrustBadgesProps {
  settings: {
    badges?: Array<{
      title: string;
      subtitle: string;
      icon?: string;
    }>;
    style?: 'grid' | 'bar' | 'cards';
  };
  isEditing?: boolean;
  onSelect?: () => void;
}

const defaultBadges = [
  { title: 'Free Shipping', subtitle: 'On orders over $50', icon: 'Truck' },
  { title: 'Easy Returns', subtitle: '30-day return policy', icon: 'RotateCcw' },
  { title: 'Secure Payment', subtitle: 'SSL encrypted checkout', icon: 'Shield' },
  { title: '24/7 Support', subtitle: 'We\'re here to help', icon: 'Headphones' },
];

const iconMap: Record<string, React.ElementType> = {
  Truck,
  RotateCcw,
  Shield,
  Headphones,
  Award,
  Clock,
};

export function TrustBadges({ settings, isEditing, onSelect }: TrustBadgesProps) {
  const {
    badges = defaultBadges,
    style = 'grid',
  } = settings;

  const displayBadges = badges.length > 0 ? badges : defaultBadges;

  const getIcon = (iconName?: string) => {
    const Icon = iconMap[iconName || 'Award'] || Award;
    return Icon;
  };

  return (
    <section
      className={cn(
        'py-12 px-6',
        style === 'bar' && 'bg-muted/50 border-y',
        isEditing && 'cursor-pointer hover:ring-2 hover:ring-primary/50 transition-all'
      )}
      onClick={onSelect}
    >
      <div className="max-w-7xl mx-auto">
        <div className={cn(
          'grid gap-6',
          style === 'grid' && 'grid-cols-2 md:grid-cols-4',
          style === 'bar' && 'grid-cols-2 md:grid-cols-4',
          style === 'cards' && 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
        )}>
          {displayBadges.map((badge, index) => {
            const Icon = getIcon(badge.icon);
            
            return (
              <div
                key={index}
                className={cn(
                  'flex items-center gap-4',
                  style === 'grid' && 'flex-col text-center',
                  style === 'bar' && 'flex-col text-center md:flex-row md:text-left',
                  style === 'cards' && 'bg-card border rounded-xl p-6'
                )}
              >
                <div className={cn(
                  'flex items-center justify-center rounded-full bg-primary/10',
                  style === 'cards' ? 'h-14 w-14' : 'h-12 w-12'
                )}>
                  <Icon className={cn(
                    'text-primary',
                    style === 'cards' ? 'h-6 w-6' : 'h-5 w-5'
                  )} />
                </div>
                <div>
                  <h3 className="font-semibold">{badge.title}</h3>
                  <p className="text-sm text-muted-foreground">{badge.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default TrustBadges;
