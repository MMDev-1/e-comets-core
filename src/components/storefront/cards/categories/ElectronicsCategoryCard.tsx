// ELECTRONICS - Card with Count, Description
// Inspiration: Amazon, Best Buy - structured, info-dense

import { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CategoryCardProps } from '../types';

export const ElectronicsCategoryCard = memo(function ElectronicsCategoryCard({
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
      <div className="border border-border rounded-lg overflow-hidden bg-card hover:shadow-lg transition-all">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          <img
            src={imageUrl}
            alt={category.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
        <div className="p-4">
          <h3 className="text-sm font-bold uppercase tracking-wide mb-1">
            {category.name}
          </h3>
          {category.description && (
            <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
              {category.description}
            </p>
          )}
          <div className="flex items-center justify-between">
            {category.productCount !== undefined && (
              <span className="text-xs text-muted-foreground">
                {category.productCount} products
              </span>
            )}
            <ChevronRight className="h-4 w-4 text-primary group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>
    </Link>
  );
});
