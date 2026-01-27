// Unified Category Card - Theme-Aware Styling

import { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ThemeId } from '@/themes/types';
import { cn } from '@/lib/utils';

export interface CategoryCardData {
  id: string;
  name: string;
  slug: string;
  image?: string;
  description?: string;
  productCount?: number;
}

interface ThemeCategoryCardProps {
  category: CategoryCardData;
  storeSlug: string;
  themeId: ThemeId;
  showCount?: boolean;
  className?: string;
}

// Theme-specific styles
const categoryStyles: Record<ThemeId, {
  cardClass: string;
  imageAspect: string;
  titleClass: string;
  overlayStyle: string;
}> = {
  fashion: {
    cardClass: 'group relative overflow-hidden',
    imageAspect: 'aspect-[3/4]',
    titleClass: 'text-lg font-semibold tracking-wide uppercase',
    overlayStyle: 'bg-gradient-to-t from-foreground/70 to-transparent',
  },
  cosmetics: {
    cardClass: 'group relative overflow-hidden rounded-xl',
    imageAspect: 'aspect-square',
    titleClass: 'text-lg font-semibold',
    overlayStyle: 'bg-gradient-to-t from-foreground/60 to-transparent',
  },
  electronics: {
    cardClass: 'group relative overflow-hidden rounded-lg border border-border',
    imageAspect: 'aspect-[4/3]',
    titleClass: 'text-base font-bold',
    overlayStyle: 'bg-gradient-to-t from-foreground/80 to-foreground/20',
  },
  food: {
    cardClass: 'group relative overflow-hidden rounded-lg',
    imageAspect: 'aspect-square',
    titleClass: 'text-lg font-bold',
    overlayStyle: 'bg-gradient-to-t from-foreground/70 to-transparent',
  },
  health: {
    cardClass: 'group relative overflow-hidden',
    imageAspect: 'aspect-[3/4]',
    titleClass: 'text-lg font-light tracking-widest uppercase',
    overlayStyle: 'bg-gradient-to-t from-foreground/60 to-transparent',
  },
  home: {
    cardClass: 'group relative overflow-hidden rounded-lg',
    imageAspect: 'aspect-square',
    titleClass: 'text-lg font-semibold',
    overlayStyle: 'bg-gradient-to-t from-foreground/70 to-transparent',
  },
  toys: {
    cardClass: 'group relative overflow-hidden rounded-2xl',
    imageAspect: 'aspect-square',
    titleClass: 'text-lg font-bold',
    overlayStyle: 'bg-gradient-to-t from-foreground/70 to-transparent',
  },
};

export const ThemeCategoryCard = memo(function ThemeCategoryCard({
  category,
  storeSlug,
  themeId,
  showCount = true,
  className,
}: ThemeCategoryCardProps) {
  const [imageError, setImageError] = useState(false);
  const styles = categoryStyles[themeId] || categoryStyles.fashion;
  const image = imageError || !category.image ? '/placeholder.svg' : category.image;

  return (
    <Link
      to={`/store/${storeSlug}/category/${category.slug}`}
      className={cn(styles.cardClass, styles.imageAspect, className)}
    >
      <img
        src={image}
        alt={category.name}
        loading="lazy"
        onError={() => setImageError(true)}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
      />
      <div className={cn('absolute inset-0', styles.overlayStyle)} />
      <div className="absolute bottom-0 left-0 right-0 p-4">
        <h3 className={cn(styles.titleClass, 'text-background')}>
          {category.name}
        </h3>
        {showCount && category.productCount && (
          <p className="text-background/70 text-sm mt-1">
            {category.productCount} Products
          </p>
        )}
      </div>
    </Link>
  );
});
