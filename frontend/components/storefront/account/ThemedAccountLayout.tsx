// Theme-Aware Account Layout Components
import { ThemeId } from '@/themes/types';
import { cn } from '@/lib/utils';
import { ReactNode } from 'react';
import { User, Sparkles, Cpu, Leaf, Crown, Home, Star } from 'lucide-react';

interface ThemeAccountConfig {
  containerClass: string;
  cardClass: string;
  headerClass: string;
  tabClass: string;
  activeTabClass: string;
  buttonClass: string;
  inputClass: string;
  accentClass: string;
  AuthIcon: typeof User;
  welcomeText: string;
}

const themeConfigs: Record<ThemeId, ThemeAccountConfig> = {
  fashion: {
    containerClass: 'bg-background',
    cardClass: 'border-0 shadow-none',
    headerClass: 'uppercase tracking-widest font-light text-sm',
    tabClass: 'uppercase tracking-wider text-xs border-b-2 border-transparent pb-2',
    activeTabClass: 'border-foreground',
    buttonClass: 'rounded-none uppercase tracking-wider',
    inputClass: 'rounded-none border-foreground/20 focus:border-foreground',
    accentClass: 'text-foreground',
    AuthIcon: User,
    welcomeText: 'Welcome Back',
  },
  electronics: {
    containerClass: 'bg-gradient-to-br from-background to-muted/30',
    cardClass: 'border rounded-lg shadow-sm',
    headerClass: 'font-bold text-lg',
    tabClass: 'text-sm rounded-md px-4 py-2 transition-colors',
    activeTabClass: 'bg-primary text-primary-foreground',
    buttonClass: 'rounded-md',
    inputClass: 'rounded-md',
    accentClass: 'text-blue-600',
    AuthIcon: Cpu,
    welcomeText: 'Access Your Account',
  },
  cosmetics: {
    containerClass: 'bg-gradient-to-b from-pink-50/50 to-background',
    cardClass: 'border rounded-2xl shadow-lg',
    headerClass: 'font-serif italic text-xl',
    tabClass: 'text-sm rounded-full px-6 py-2 transition-all',
    activeTabClass: 'bg-pink-100 text-pink-700',
    buttonClass: 'rounded-full',
    inputClass: 'rounded-xl border-pink-200 focus:border-pink-400',
    accentClass: 'text-pink-600',
    AuthIcon: Sparkles,
    welcomeText: 'Hello, Beautiful',
  },
  food: {
    containerClass: 'bg-gradient-to-b from-green-50/30 to-background',
    cardClass: 'border rounded-xl shadow-sm',
    headerClass: 'font-semibold text-lg',
    tabClass: 'text-sm rounded-lg px-4 py-2 transition-colors',
    activeTabClass: 'bg-green-100 text-green-700',
    buttonClass: 'rounded-lg',
    inputClass: 'rounded-lg border-green-200 focus:border-green-500',
    accentClass: 'text-green-600',
    AuthIcon: Leaf,
    welcomeText: 'Welcome to Freshness',
  },
  health: {
    containerClass: 'bg-gradient-to-b from-amber-50/30 to-background',
    cardClass: 'border border-amber-200/50 rounded-sm shadow-xl',
    headerClass: 'font-serif tracking-wide text-xl',
    tabClass: 'text-sm border-b-2 border-transparent px-4 py-2',
    activeTabClass: 'border-amber-500 text-amber-700',
    buttonClass: 'rounded-none border-2',
    inputClass: 'rounded-none border-amber-200 focus:border-amber-500',
    accentClass: 'text-amber-700',
    AuthIcon: Crown,
    welcomeText: 'Welcome, Valued Member',
  },
  home: {
    containerClass: 'bg-muted/20',
    cardClass: 'border rounded-lg shadow-sm',
    headerClass: 'font-medium text-lg',
    tabClass: 'text-sm rounded-lg px-4 py-2 transition-colors',
    activeTabClass: 'bg-orange-100 text-orange-700',
    buttonClass: 'rounded-lg',
    inputClass: 'rounded-lg',
    accentClass: 'text-orange-600',
    AuthIcon: Home,
    welcomeText: 'Welcome Home',
  },
  toys: {
    containerClass: 'bg-gradient-to-b from-purple-50/50 via-pink-50/30 to-background',
    cardClass: 'border-2 border-dashed border-primary/30 rounded-3xl shadow-lg',
    headerClass: 'font-bold text-xl',
    tabClass: 'text-sm rounded-full px-6 py-2 transition-all',
    activeTabClass: 'bg-purple-100 text-purple-700',
    buttonClass: 'rounded-full',
    inputClass: 'rounded-2xl border-purple-200 focus:border-purple-400',
    accentClass: 'text-purple-600',
    AuthIcon: Star,
    welcomeText: 'Hey there! 👋',
  },
};

export function getAccountConfig(themeId: ThemeId): ThemeAccountConfig {
  return themeConfigs[themeId];
}

interface ThemedAccountContainerProps {
  themeId: ThemeId;
  children: ReactNode;
}

export function ThemedAccountContainer({ themeId, children }: ThemedAccountContainerProps) {
  const config = themeConfigs[themeId];
  return (
    <div className={cn('min-h-[80vh] py-8', config.containerClass)}>
      <div className="container mx-auto px-4 max-w-4xl">
        {children}
      </div>
    </div>
  );
}

interface ThemedAccountCardProps {
  themeId: ThemeId;
  children: ReactNode;
  className?: string;
}

export function ThemedAccountCard({ themeId, children, className }: ThemedAccountCardProps) {
  const config = themeConfigs[themeId];
  return (
    <div className={cn('bg-card p-6', config.cardClass, className)}>
      {children}
    </div>
  );
}

interface ThemedAuthHeaderProps {
  themeId: ThemeId;
  mode: 'login' | 'register';
}

export function ThemedAuthHeader({ themeId, mode }: ThemedAuthHeaderProps) {
  const config = themeConfigs[themeId];
  const Icon = config.AuthIcon;
  
  return (
    <div className="text-center mb-6">
      <div className={cn(
        'w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4',
        'bg-primary/10'
      )}>
        <Icon className={cn('h-8 w-8', config.accentClass)} />
      </div>
      <h1 className={cn('text-foreground', config.headerClass)}>
        {mode === 'login' ? config.welcomeText : 'Create Account'}
      </h1>
      <p className="text-muted-foreground text-sm mt-1">
        {mode === 'login' 
          ? 'Sign in to access your account' 
          : 'Join us for exclusive benefits'}
      </p>
    </div>
  );
}

interface ThemedTabsProps {
  themeId: ThemeId;
  activeTab: string;
  tabs: { id: string; label: string }[];
  onTabChange: (id: string) => void;
}

export function ThemedTabs({ themeId, activeTab, tabs, onTabChange }: ThemedTabsProps) {
  const config = themeConfigs[themeId];
  
  return (
    <div className="flex gap-2 mb-6 border-b border-border pb-2">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={cn(
            'transition-all',
            config.tabClass,
            activeTab === tab.id && config.activeTabClass
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
