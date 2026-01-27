// Unified Category Card - Production-Ready, Theme-Aware
// Uses CSS tokens for all styling

import { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ThemeId } from '@/themes/types';
import { cn } from '@/lib/utils';
import { ArrowRight } from 'lucide-react';

export interface CategoryData {
  id: string;
  name: string;
  slug: string;
  image?: string;
  description?: string;
  productCount?: number;
}

interface UnifiedCategoryCardProps {
  category: CategoryData;
  storeSlug: string;
  themeId: ThemeId;
  showCount?: boolean;
  className?: string;
}

// Theme-specific visual configurations
const themeStyles: Record<ThemeId, {
  cardClass: string;
  imageAspect: string;
  overlayStyle: string;
  titleClass: string;
  textPosition: 'bottom' | 'center' | 'overlay';
  imageRadius: string;
  hoverEffect: string;
}> = {
  fashion: {
    cardClass: 'group cursor-pointer',
    imageAspect: 'aspect-[3/4]',
    overlayStyle: 'bg-gradient-to-t from-foreground/80 via-foreground/20 to-transparent',
    titleClass: 'text-lg font-semibold tracking-wide',
    textPosition: 'bottom',
    imageRadius: 'rounded-sm',
    hoverEffect: 'group-hover:scale-110',
  },
  cosmetics: {
    cardClass: 'group cursor-pointer',
    imageAspect: 'aspect-square',
    overlayStyle: 'bg-gradient-to-t from-foreground/60 to-transparent',
    titleClass: 'text-base font-medium',
    textPosition: 'bottom',
    imageRadius: 'rounded-2xl',
    hoverEffect: 'group-hover:scale-105',
  },
  electronics: {
    cardClass: 'group cursor-pointer border border-border rounded-lg overflow-hidden bg-card shadow-sm hover:shadow-lg transition-shadow',
    imageAspect: 'aspect-[4/3]',
    overlayStyle: 'bg-gradient-to-t from-foreground/70 to-transparent',
    titleClass: 'text-sm font-bold uppercase tracking-wider',
    textPosition: 'bottom',
    imageRadius: 'rounded-none',
    hoverEffect: 'group-hover:scale-105',
  },
  food: {
    cardClass: 'group cursor-pointer',
    imageAspect: 'aspect-square',
    overlayStyle: 'bg-gradient-to-t from-foreground/70 via-foreground/30 to-transparent',
    titleClass: 'text-base font-semibold',
    textPosition: 'bottom',
    imageRadius: 'rounded-xl',
    hoverEffect: 'group-hover:scale-105',
  },
  health: {
    cardClass: 'group cursor-pointer',
    imageAspect: 'aspect-[3/4]',
    overlayStyle: 'bg-foreground/30 group-hover:bg-foreground/40 transition-colors',
    titleClass: 'text-sm font-light tracking-[0.2em] uppercase',
    textPosition: 'center',
    imageRadius: 'rounded-none',
    hoverEffect: 'group-hover:scale-103',
  },
  home: {
    cardClass: 'group cursor-pointer',
    imageAspect: 'aspect-[4/3]',
    overlayStyle: 'bg-gradient-to-t from-foreground/60 to-transparent',
    titleClass: 'text-base font-medium',
    textPosition: 'bottom',
    imageRadius: 'rounded-lg',
    hoverEffect: 'group-hover:scale-105',
  },
  toys: {
    cardClass: 'group cursor-pointer',
    imageAspect: 'aspect-square',
    overlayStyle: 'bg-gradient-to-t from-primary/80 to-transparent',
    titleClass: 'text-base font-bold',
    textPosition: 'bottom',
    imageRadius: 'rounded-3xl',
    hoverEffect: 'group-hover:scale-110 group-hover:rotate-1',
  },
};

export const UnifiedCategoryCard = memo(function UnifiedCategoryCard({
  category,
  storeSlug,
  themeId,
  showCount = true,
  className,
}: UnifiedCategoryCardProps) {
  const [imageError, setImageError] = useState(false);
  const styles = themeStyles[themeId] || themeStyles.fashion;
  
  const imageUrl = imageError || !category.image ? '/placeholder.svg' : category.image;

  return (
    <Link
      to={`/store/${storeSlug}/category/${category.slug}`}
      className={cn(styles.cardClass, className)}
    >
      <div className={cn('relative overflow-hidden', styles.imageAspect, styles.imageRadius)}>
        {/* Image */}
        <img
          src={imageUrl}
          alt={category.name}
          loading="lazy"
          onError={() => setImageError(true)}
          className={cn(
            'absolute inset-0 w-full h-full object-cover transition-transform duration-700',
            styles.hoverEffect
          )}
        />
        
        {/* Overlay */}
        <div className={cn('absolute inset-0', styles.overlayStyle)} />
        
        {/* Content */}
        <div className={cn(
          'absolute inset-0 flex flex-col p-4',
          styles.textPosition === 'center' && 'items-center justify-center',
          styles.textPosition === 'bottom' && 'justify-end'
        )}>
          <h3 className={cn(
            styles.titleClass,
            'text-background transition-transform',
            styles.textPosition === 'center' && 'text-center'
          )}>
            {category.name}
          </h3>
          
          {showCount && category.productCount !== undefined && (
            <p className={cn(
              'text-background/70 text-sm mt-1',
              styles.textPosition === 'center' && 'text-center'
            )}>
              {category.productCount} Products
            </p>
          )}
          
          {/* Arrow indicator on hover */}
          <div className={cn(
            'flex items-center gap-1 text-background text-sm mt-2 transition-all duration-300',
            'opacity-0 translate-x-[-10px] group-hover:opacity-100 group-hover:translate-x-0'
          )}>
            Shop Now <ArrowRight className="h-4 w-4" />
          </div>
        </div>
      </div>
    </Link>
  );
});
