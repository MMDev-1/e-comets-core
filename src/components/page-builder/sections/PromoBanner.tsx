// Promo Banner Section
// Promotional announcements and sales

import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface PromoBannerProps {
  settings: {
    headline?: string;
    subtext?: string;
    ctaText?: string;
    ctaLink?: string;
    backgroundColor?: string;
    textColor?: string;
    style?: 'minimal' | 'gradient' | 'bold';
  };
  isEditing?: boolean;
  onSelect?: () => void;
}

export function PromoBanner({ settings, isEditing, onSelect }: PromoBannerProps) {
  const {
    headline = 'Summer Sale - Up to 50% Off',
    subtext = 'Limited time only. Don\'t miss out!',
    ctaText = 'Shop Sale',
    style = 'gradient',
  } = settings;

  return (
    <section
      className={cn(
        'py-8 px-6',
        style === 'minimal' && 'bg-muted',
        style === 'gradient' && 'bg-gradient-to-r from-primary to-primary/80',
        style === 'bold' && 'bg-foreground',
        isEditing && 'cursor-pointer hover:ring-2 hover:ring-primary/50 transition-all'
      )}
      onClick={onSelect}
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-center md:text-left">
            <div className={cn(
              'hidden md:flex items-center justify-center w-12 h-12 rounded-full',
              style === 'minimal' ? 'bg-primary/10' : 'bg-white/10'
            )}>
              <Sparkles className={cn(
                'h-6 w-6',
                style === 'minimal' ? 'text-primary' : 'text-white'
              )} />
            </div>
            <div>
              <h3 className={cn(
                'text-xl md:text-2xl font-bold',
                style === 'minimal' ? 'text-foreground' : 'text-white'
              )}>
                {headline}
              </h3>
              <p className={cn(
                'text-sm',
                style === 'minimal' ? 'text-muted-foreground' : 'text-white/80'
              )}>
                {subtext}
              </p>
            </div>
          </div>
          
          <Button 
            variant={style === 'minimal' ? 'default' : 'secondary'}
            className="gap-2 whitespace-nowrap"
          >
            {ctaText}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
  );
}

export default PromoBanner;
