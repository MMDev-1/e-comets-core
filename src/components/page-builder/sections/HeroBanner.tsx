// Hero Banner Section
// Full-width hero with headline, subheadline, and CTA

import React from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface HeroBannerProps {
  settings: {
    headline?: string;
    subheadline?: string;
    ctaText?: string;
    ctaLink?: string;
    backgroundImage?: string;
    overlayOpacity?: number;
    alignment?: 'left' | 'center' | 'right';
    height?: 'small' | 'medium' | 'large' | 'full';
  };
  isEditing?: boolean;
  onSelect?: () => void;
}

const heightClasses = {
  small: 'min-h-[300px]',
  medium: 'min-h-[450px]',
  large: 'min-h-[600px]',
  full: 'min-h-screen',
};

const alignmentClasses = {
  left: 'items-start text-left',
  center: 'items-center text-center',
  right: 'items-end text-right',
};

export function HeroBanner({ settings, isEditing, onSelect }: HeroBannerProps) {
  const {
    headline = 'Welcome to Our Store',
    subheadline = 'Discover amazing products curated just for you',
    ctaText = 'Shop Now',
    ctaLink = '/products',
    backgroundImage,
    overlayOpacity = 40,
    alignment = 'center',
    height = 'large',
  } = settings;

  return (
    <section
      className={cn(
        'relative w-full flex flex-col justify-center px-6 py-16',
        heightClasses[height],
        alignmentClasses[alignment],
        isEditing && 'cursor-pointer hover:ring-2 hover:ring-primary/50 transition-all'
      )}
      onClick={onSelect}
      style={{
        backgroundImage: backgroundImage ? `url(${backgroundImage})` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Overlay */}
      {backgroundImage && (
        <div 
          className="absolute inset-0 bg-black"
          style={{ opacity: overlayOpacity / 100 }}
        />
      )}
      
      {/* Default gradient background if no image */}
      {!backgroundImage && (
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-secondary/20" />
      )}

      {/* Content */}
      <div className={cn(
        'relative z-10 max-w-4xl mx-auto flex flex-col gap-6',
        alignmentClasses[alignment]
      )}>
        <h1 className={cn(
          'text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight',
          backgroundImage ? 'text-white' : 'text-foreground'
        )}>
          {headline}
        </h1>
        
        <p className={cn(
          'text-lg md:text-xl max-w-2xl',
          backgroundImage ? 'text-white/90' : 'text-muted-foreground'
        )}>
          {subheadline}
        </p>

        <Button size="lg" className="w-fit text-base px-8">
          {ctaText}
        </Button>
      </div>
    </section>
  );
}

export default HeroBanner;
