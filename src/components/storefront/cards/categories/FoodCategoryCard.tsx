// FOOD - Bold, Product Count, Quick Access
// Inspiration: Thrive Market - efficient, price-focused

import { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { CategoryCardProps } from '../types';

export const FoodCategoryCard = memo(function FoodCategoryCard({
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
      <div className="relative aspect-square overflow-hidden rounded-xl">
        <img
          src={imageUrl}
          alt={category.name}
          loading="lazy"
          onError={() => setImageError(true)}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/30 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <h3 className="text-base font-bold text-background">
            {category.name}
          </h3>
          {category.productCount !== undefined && (
            <span className="text-xs text-background/70">
              {category.productCount} items
            </span>
          )}
        </div>
      </div>
    </Link>
  );
});
