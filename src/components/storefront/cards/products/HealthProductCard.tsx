// HEALTH/LUXURY - Minimal, Cinematic, Spacious
// Inspiration: Tiffany, Cartier - restrained, elegant, considered purchase

import { memo, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ProductCardProps } from '../types';

export const HealthProductCard = memo(function HealthProductCard({
  product,
  storeSlug,
  onAddToCart,
  className,
}: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [imageError, setImageError] = useState(false);

  const mainImage = imageError || !product.images?.[0] ? '/placeholder.svg' : product.images[0];

  const handleAddToCart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onAddToCart?.(product);
  }, [onAddToCart, product]);

  return (
    <div 
      className={cn('group', className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/store/${storeSlug}/product/${product.slug}`} className="block">
        {/* Image - 3:4 Portrait, Minimal Overlay */}
        <div className="relative aspect-[3/4] overflow-hidden mb-6">
          <img
            src={mainImage}
            alt={product.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-102"
          />

          {/* Subtle Hover Action */}
          <div className={cn(
            'absolute inset-0 bg-foreground/5 transition-opacity duration-500',
            isHovered ? 'opacity-100' : 'opacity-0'
          )} />

          <div className={cn(
            'absolute bottom-0 left-0 right-0 p-6 transition-all duration-500',
            isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          )}>
            <Button
              onClick={handleAddToCart}
              variant="outline"
              className="w-full h-12 rounded-none border-background text-background hover:bg-background hover:text-foreground text-xs uppercase tracking-[0.2em]"
            >
              Add to Collection
            </Button>
          </div>
        </div>

        {/* Product Info - Minimal, Elegant */}
        <div className="text-center space-y-2">
          <h3 className="text-xs font-light tracking-[0.15em] uppercase">
            {product.name}
          </h3>
          <p className="text-sm font-light tracking-wide">
            ${product.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
        </div>
      </Link>
    </div>
  );
});
