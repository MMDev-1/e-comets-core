// TOYS - Playful, Rounded, Colorful
// Inspiration: Primary, FAO Schwarz - fun, vibrant

import { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { CategoryCardProps } from '../types';

export const ToysCategoryCard = memo(function ToysCategoryCard({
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
      <div className="relative aspect-square overflow-hidden rounded-3xl">
        <img
          src={imageUrl}
          alt={category.name}
          loading="lazy"
          onError={() => setImageError(true)}
          className="absolute inset-0 w-full h-full object-cover transition-all duration-300 group-hover:scale-110 group-hover:rotate-1"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 p-5 text-center">
          <h3 className="text-base font-bold text-background">
            {category.name}
          </h3>
          {category.productCount !== undefined && (
            <span className="text-xs text-background/80">
              {category.productCount} toys
            </span>
          )}
        </div>
      </div>
    </Link>
  );
});
