// FASHION - Editorial, Full-Bleed, Minimal Text
// Inspiration: Zara - spacious, image-forward

import { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CategoryCardProps } from '../types';

export const FashionCategoryCard = memo(function FashionCategoryCard({
  category,
  storeSlug,
  className,
}: CategoryCardProps) {
  const [imageError, setImageError] = useState(false);
  const imageUrl = imageError || !category.image ? '/placeholder.svg' : category.image;

  return (
    <Link
      to={`/store/${storeSlug}/category/${category.slug}`}
      className={cn('group block relative', className)}
    >
      <div className="relative aspect-[3/4] overflow-hidden">
        <img
          src={imageUrl}
          alt={category.name}
          loading="lazy"
          onError={() => setImageError(true)}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/20 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <h3 className="text-lg font-medium tracking-wide text-background mb-1">
            {category.name}
          </h3>
          <span className="text-sm text-background/70 flex items-center gap-1 transition-all group-hover:gap-2">
            Shop Now <ArrowRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
});
