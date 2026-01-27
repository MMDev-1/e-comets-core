// HOME - Lifestyle, Room Context
// Inspiration: Wayfair, West Elm - lifestyle imagery

import { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CategoryCardProps } from '../types';

export const HomeCategoryCard = memo(function HomeCategoryCard({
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
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg">
        <img
          src={imageUrl}
          alt={category.name}
          loading="lazy"
          onError={() => setImageError(true)}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 p-5">
          <h3 className="text-base font-medium text-background mb-1">
            {category.name}
          </h3>
          {category.productCount !== undefined && (
            <span className="text-xs text-background/70">
              {category.productCount} products
            </span>
          )}
          <span className="flex items-center gap-1 text-xs text-background/80 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
            Browse Collection <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      </div>
    </Link>
  );
});
