// Theme-Aware Order Confirmation Components
import { ThemeId } from '@/themes/types';
import { cn } from '@/lib/utils';
import { 
  CheckCircle, Sparkles, Heart, Leaf, Crown, Home as HomeIcon, 
  Star, Package, Truck, Clock, Gift
} from 'lucide-react';
import { ReactNode } from 'react';

interface ThemeLayoutConfig {
  containerClass: string;
  cardClass: string;
  headerClass: string;
  successIconClass: string;
  successBgClass: string;
  accentClass: string;
  buttonClass: string;
  SuccessIcon: typeof CheckCircle;
  greeting: string;
  tagline: string;
}

const themeConfigs: Record<ThemeId, ThemeLayoutConfig> = {
  fashion: {
    containerClass: 'bg-background',
    cardClass: 'border-0 shadow-none bg-transparent',
    headerClass: 'tracking-widest uppercase font-light',
    successIconClass: 'text-foreground',
    successBgClass: 'bg-transparent border-2 border-foreground',
    accentClass: 'text-foreground',
    buttonClass: 'rounded-none uppercase tracking-wider',
    SuccessIcon: CheckCircle,
    greeting: 'Thank You',
    tagline: 'Your order has been placed successfully',
  },
  electronics: {
    containerClass: 'bg-gradient-to-br from-background to-muted/50',
    cardClass: 'border rounded-lg shadow-sm',
    headerClass: 'font-bold',
    successIconClass: 'text-blue-500',
    successBgClass: 'bg-blue-500/10',
    accentClass: 'text-blue-600',
    buttonClass: 'rounded-md',
    SuccessIcon: CheckCircle,
    greeting: 'Order Confirmed!',
    tagline: 'Your tech is on its way',
  },
  cosmetics: {
    containerClass: 'bg-gradient-to-b from-pink-50/50 to-background',
    cardClass: 'border rounded-2xl shadow-sm',
    headerClass: 'font-serif italic',
    successIconClass: 'text-pink-500',
    successBgClass: 'bg-gradient-to-br from-pink-100 to-rose-100',
    accentClass: 'text-pink-600',
    buttonClass: 'rounded-full',
    SuccessIcon: Sparkles,
    greeting: 'Gorgeous!',
    tagline: 'Your beauty essentials are being prepared with care',
  },
  food: {
    containerClass: 'bg-gradient-to-b from-green-50/30 to-background',
    cardClass: 'border rounded-xl shadow-sm',
    headerClass: 'font-semibold',
    successIconClass: 'text-green-600',
    successBgClass: 'bg-green-100',
    accentClass: 'text-green-700',
    buttonClass: 'rounded-lg',
    SuccessIcon: Leaf,
    greeting: 'Fresh Order Placed!',
    tagline: 'Your wholesome goods are being freshly packed',
  },
  health: {
    containerClass: 'bg-gradient-to-b from-amber-50/30 to-background',
    cardClass: 'border border-amber-200/50 rounded-sm shadow-lg',
    headerClass: 'font-serif tracking-wide',
    successIconClass: 'text-amber-600',
    successBgClass: 'bg-gradient-to-br from-amber-100 to-yellow-50 border border-amber-200',
    accentClass: 'text-amber-700',
    buttonClass: 'rounded-none border-2',
    SuccessIcon: Crown,
    greeting: 'Exquisite Choice',
    tagline: 'Your precious piece will be carefully packaged',
  },
  home: {
    containerClass: 'bg-muted/20',
    cardClass: 'border rounded-lg shadow-sm',
    headerClass: 'font-medium',
    successIconClass: 'text-orange-500',
    successBgClass: 'bg-orange-100',
    accentClass: 'text-orange-600',
    buttonClass: 'rounded-lg',
    SuccessIcon: HomeIcon,
    greeting: 'Order Received!',
    tagline: 'Your home essentials are on their way',
  },
  toys: {
    containerClass: 'bg-gradient-to-b from-purple-50/50 via-pink-50/30 to-background',
    cardClass: 'border-2 border-dashed border-primary/30 rounded-3xl shadow-lg',
    headerClass: 'font-bold',
    successIconClass: 'text-purple-500',
    successBgClass: 'bg-gradient-to-br from-purple-100 to-pink-100',
    accentClass: 'text-purple-600',
    buttonClass: 'rounded-full',
    SuccessIcon: Star,
    greeting: 'Yay! Order Placed! 🎉',
    tagline: 'Something fun is coming your way!',
  },
};

interface ThemedOrderContainerProps {
  themeId: ThemeId;
  children: ReactNode;
}

export function ThemedOrderContainer({ themeId, children }: ThemedOrderContainerProps) {
  const config = themeConfigs[themeId];
  
  return (
    <div className={cn('min-h-screen', config.containerClass)}>
      <div className="container max-w-3xl mx-auto px-4 py-8">
        {children}
      </div>
    </div>
  );
}

interface ThemedSuccessHeaderProps {
  themeId: ThemeId;
}

export function ThemedSuccessHeader({ themeId }: ThemedSuccessHeaderProps) {
  const config = themeConfigs[themeId];
  const Icon = config.SuccessIcon;
  
  return (
    <div className="text-center mb-8">
      <div className={cn(
        'w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4',
        config.successBgClass
      )}>
        <Icon className={cn('h-10 w-10', config.successIconClass)} />
      </div>
      <h1 className={cn('text-3xl text-foreground mb-2', config.headerClass)}>
        {config.greeting}
      </h1>
      <p className="text-muted-foreground">{config.tagline}</p>
    </div>
  );
}

interface ThemedOrderCardProps {
  themeId: ThemeId;
  children: ReactNode;
  className?: string;
}

export function ThemedOrderCard({ themeId, children, className }: ThemedOrderCardProps) {
  const config = themeConfigs[themeId];
  
  return (
    <div className={cn('bg-card p-6', config.cardClass, className)}>
      {children}
    </div>
  );
}

interface ThemedTimelineProps {
  themeId: ThemeId;
  status: string;
}

const timelineSteps = [
  { key: 'pending', label: 'Order Placed', icon: Package },
  { key: 'processing', label: 'Processing', icon: Clock },
  { key: 'shipped', label: 'Shipped', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: Gift },
];

export function ThemedOrderTimeline({ themeId, status }: ThemedTimelineProps) {
  const config = themeConfigs[themeId];
  const currentIndex = timelineSteps.findIndex(s => s.key === status);
  
  return (
    <div className="flex items-center justify-between w-full py-4">
      {timelineSteps.map((step, index) => {
        const Icon = step.icon;
        const isComplete = index <= currentIndex;
        const isCurrent = index === currentIndex;
        
        return (
          <div key={step.key} className="flex flex-col items-center relative flex-1">
            {index > 0 && (
              <div 
                className={cn(
                  'absolute top-4 right-1/2 w-full h-0.5 -z-10',
                  isComplete ? 'bg-primary' : 'bg-muted'
                )} 
              />
            )}
            <div className={cn(
              'w-8 h-8 rounded-full flex items-center justify-center transition-all',
              isComplete ? config.successBgClass : 'bg-muted',
              isCurrent && 'ring-2 ring-primary ring-offset-2'
            )}>
              <Icon className={cn(
                'h-4 w-4',
                isComplete ? config.successIconClass : 'text-muted-foreground'
              )} />
            </div>
            <span className={cn(
              'text-xs mt-2 text-center',
              isComplete ? config.accentClass : 'text-muted-foreground'
            )}>
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function getThemedButtonClass(themeId: ThemeId): string {
  return themeConfigs[themeId].buttonClass;
}

export function getThemeConfig(themeId: ThemeId): ThemeLayoutConfig {
  return themeConfigs[themeId];
}
