// HEALTH/LUXURY - Minimal, Centered Text
// Inspiration: Tiffany - restrained, elegant

import { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { CategoryCardProps } from '../types';

export const HealthCategoryCard = memo(function HealthCategoryCard({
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
      <div className="relative aspect-[3/4] overflow-hidden">
        <img
          src={imageUrl}
          alt={category.name}
          loading="lazy"
          onError={() => setImageError(true)}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-102"
        />
        <div className="absolute inset-0 bg-foreground/25 group-hover:bg-foreground/35 transition-colors" />
        
        <div className="absolute inset-0 flex items-center justify-center">
          <h3 className="text-sm font-light tracking-[0.2em] uppercase text-background text-center">
            {category.name}
          </h3>
        </div>
      </div>
    </Link>
  );
});
