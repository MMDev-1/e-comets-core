// TOYS - Playful, Age-Badge, Colorful
// Inspiration: Primary, FAO Schwarz - fun, vibrant, age-appropriate

import { memo, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { ShoppingBag, Check, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ProductCardProps } from '../types';

export const ToysProductCard = memo(function ToysProductCard({
  product,
  storeSlug,
  onAddToCart,
  className,
}: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  const mainImage = imageError || !product.images?.[0] ? '/placeholder.svg' : product.images[0];
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;

  const handleAddToCart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onAddToCart?.(product);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  }, [onAddToCart, product]);

  return (
    <div 
      className={cn('group', className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/store/${storeSlug}/product/${product.slug}`} className="block">
        {/* Image - Square, Playful */}
        <div className="relative aspect-square overflow-hidden bg-secondary/50 rounded-2xl mb-3">
          <img
            src={mainImage}
            alt={product.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className={cn(
              'absolute inset-0 w-full h-full object-cover transition-all duration-300',
              isHovered && 'scale-110 rotate-1'
            )}
          />

          {/* Age Badge */}
          {product.ageRange && (
            <div className="absolute top-3 left-3">
              <Badge className="bg-primary text-primary-foreground rounded-full font-bold">
                {product.ageRange}
              </Badge>
            </div>
          )}

          {/* Sale Badge */}
          {hasDiscount && (
            <div className="absolute top-3 right-3">
              <Badge className="bg-accent text-accent-foreground rounded-full font-bold animate-bounce">
                Sale!
              </Badge>
            </div>
          )}

          {/* Add to Cart - Fun Animation */}
          <button
            onClick={handleAddToCart}
            className={cn(
              'absolute bottom-3 right-3 p-3 rounded-full shadow-lg transition-all',
              addedToCart 
                ? 'bg-green-500 text-white scale-110' 
                : 'bg-primary text-primary-foreground hover:scale-110',
              isHovered && 'animate-pulse'
            )}
          >
            {addedToCart ? <Check className="h-5 w-5" /> : <ShoppingBag className="h-5 w-5" />}
          </button>
        </div>

        {/* Product Info */}
        <div className="space-y-1.5">
          {/* Category */}
          <p className="text-[10px] uppercase tracking-wide text-primary font-bold">
            {product.category}
          </p>

          {/* Title */}
          <h3 className="text-sm font-bold line-clamp-2">
            {product.name}
          </h3>

          {/* Rating */}
          {product.rating && (
            <div className="flex items-center gap-1">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={cn(
                      'h-3.5 w-3.5',
                      i < Math.floor(product.rating!) 
                        ? 'fill-amber-400 text-amber-400' 
                        : 'fill-muted text-muted'
                    )} 
                  />
                ))}
              </div>
              <span className="text-xs">({product.reviewCount})</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold text-primary">
              ${product.price.toFixed(2)}
            </span>
            {hasDiscount && (
              <span className="text-sm text-muted-foreground line-through">
                ${product.compareAtPrice!.toFixed(2)}
              </span>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
});
