// COSMETICS - Soft, Rounded, Elegant
// Inspiration: Sephora - aspirational, clean

import { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CategoryCardProps } from '../types';

export const CosmeticsCategoryCard = memo(function CosmeticsCategoryCard({
  category,
  storeSlug,
  className,
}: CategoryCardProps) {
  const [imageError, setImageError] = useState(false);
  const imageUrl = imageError || !category.image ? '/placeholder.svg' : category.image;

  return (
    <Link
      to={`/store/${storeSlug}/category/${category.slug}`}
      className={cn('group block', className)}
    >
      <div className="relative aspect-square overflow-hidden rounded-2xl">
        <img
          src={imageUrl}
          alt={category.name}
          loading="lazy"
          onError={() => setImageError(true)}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 to-transparent group-hover:from-foreground/70 transition-colors" />
        
        <div className="absolute bottom-0 left-0 right-0 p-5 text-center">
          <h3 className="text-base font-medium text-background mb-1">
            {category.name}
          </h3>
          <span className="text-xs text-background/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
            Explore <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      </div>
    </Link>
  );
});
