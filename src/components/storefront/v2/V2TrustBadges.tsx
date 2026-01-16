// V2 Trust Badges - Shipping, returns, security icons
import React from 'react';
import { motion } from 'framer-motion';
import {
  Truck,
  RotateCcw,
  ShieldCheck,
  CreditCard,
  HeadphonesIcon,
  Award,
  Clock,
  Gift,
  Leaf,
  Heart,
  LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface TrustBadge {
  id: string;
  icon: string;
  title: string;
  description?: string;
}

export interface V2TrustBadgesProps {
  title?: string;
  badges?: TrustBadge[];
  layout?: 'inline' | 'grid' | 'cards';
  columns?: 2 | 3 | 4 | 5 | 6;
  showDescriptions?: boolean;
  iconSize?: 'sm' | 'md' | 'lg';
  backgroundColor?: 'transparent' | 'muted' | 'primary';
  className?: string;
}

const defaultBadges: TrustBadge[] = [
  {
    id: 'shipping',
    icon: 'truck',
    title: 'Free Shipping',
    description: 'On orders over $50',
  },
  {
    id: 'returns',
    icon: 'rotate-ccw',
    title: 'Easy Returns',
    description: '30-day return policy',
  },
  {
    id: 'secure',
    icon: 'shield-check',
    title: 'Secure Payment',
    description: '100% secure checkout',
  },
  {
    id: 'support',
    icon: 'headphones',
    title: '24/7 Support',
    description: 'Dedicated support team',
  },
];

const iconMap: Record<string, LucideIcon> = {
  'truck': Truck,
  'rotate-ccw': RotateCcw,
  'shield-check': ShieldCheck,
  'credit-card': CreditCard,
  'headphones': HeadphonesIcon,
  'award': Award,
  'clock': Clock,
  'gift': Gift,
  'leaf': Leaf,
  'heart': Heart,
};

export function V2TrustBadges({
  title,
  badges = defaultBadges,
  layout = 'inline',
  columns = 4,
  showDescriptions = true,
  iconSize = 'md',
  backgroundColor = 'transparent',
  className,
}: V2TrustBadgesProps) {
  const backgroundClasses = {
    transparent: '',
    muted: 'bg-muted',
    primary: 'bg-primary text-primary-foreground',
  };

  const iconSizeClasses = {
    sm: 'h-5 w-5',
    md: 'h-6 w-6 md:h-8 md:w-8',
    lg: 'h-8 w-8 md:h-10 md:w-10',
  };

  const columnClasses = {
    2: 'grid-cols-2',
    3: 'grid-cols-2 md:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-4',
    5: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5',
    6: 'grid-cols-3 md:grid-cols-6',
  };

  const isPrimaryBg = backgroundColor === 'primary';

  const renderBadge = (badge: TrustBadge, index: number) => {
    const IconComponent = iconMap[badge.icon] || ShieldCheck;

    return (
      <motion.div
        key={badge.id}
        className={cn(
          'flex items-center gap-3',
          layout === 'inline' && 'justify-center',
          layout === 'grid' && 'flex-col text-center',
          layout === 'cards' && 'flex-col text-center p-6 bg-card rounded-lg border border-border'
        )}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
      >
        <div
          className={cn(
            'flex items-center justify-center rounded-full',
            layout === 'cards' && 'w-14 h-14',
            layout !== 'cards' && 'shrink-0',
            isPrimaryBg
              ? 'bg-primary-foreground/10 text-primary-foreground'
              : layout === 'cards'
              ? 'bg-primary/10 text-primary'
              : 'text-primary'
          )}
        >
          <IconComponent className={iconSizeClasses[iconSize]} />
        </div>
        <div className={layout === 'grid' || layout === 'cards' ? '' : ''}>
          <p
            className={cn(
              'font-medium',
              layout === 'inline' && 'text-sm',
              isPrimaryBg ? 'text-primary-foreground' : 'text-foreground'
            )}
          >
            {badge.title}
          </p>
          {showDescriptions && badge.description && (
            <p
              className={cn(
                'text-xs md:text-sm',
                isPrimaryBg ? 'text-primary-foreground/70' : 'text-muted-foreground'
              )}
            >
              {badge.description}
            </p>
          )}
        </div>
      </motion.div>
    );
  };

  if (layout === 'inline') {
    return (
      <section
        className={cn(
          'py-4 md:py-6 border-y border-border',
          backgroundClasses[backgroundColor],
          className
        )}
      >
        <div className="container px-4">
          <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10">
            {badges.map((badge, idx) => renderBadge(badge, idx))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className={cn(
        'py-8 md:py-12',
        backgroundClasses[backgroundColor],
        className
      )}
    >
      <div className="container px-4">
        {title && (
          <motion.h2
            className={cn(
              'text-2xl md:text-3xl font-bold text-center mb-8',
              isPrimaryBg ? 'text-primary-foreground' : 'text-foreground'
            )}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {title}
          </motion.h2>
        )}

        <div className={cn('grid gap-6', columnClasses[columns])}>
          {badges.map((badge, idx) => renderBadge(badge, idx))}
        </div>
      </div>
    </section>
  );
}
