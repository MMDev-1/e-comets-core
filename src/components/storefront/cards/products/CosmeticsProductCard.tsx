// COSMETICS - Beauty-Focused, Rating + Swatches
// Inspiration: Sephora, Glossier - aspirational, clean, rating-forward

import { memo, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, Eye, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ProductCardProps } from '../types';

export const CosmeticsProductCard = memo(function CosmeticsProductCard({
  product,
  storeSlug,
  onAddToCart,
  onWishlist,
  className,
}: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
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

  const handleWishlist = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWishlisted(prev => !prev);
    onWishlist?.(product);
  }, [onWishlist, product]);

  return (
    <div 
      className={cn('group relative', className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/store/${storeSlug}/product/${product.slug}`} className="block">
        {/* Image - Square, Clean Background */}
        <div className="relative aspect-square overflow-hidden bg-secondary/30 rounded-xl mb-3">
          <img
            src={mainImage}
            alt={product.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {product.tags?.includes('Bestseller') && (
              <Badge className="bg-primary text-primary-foreground rounded-full text-[10px] px-2">
                Bestseller
              </Badge>
            )}
            {hasDiscount && (
              <Badge className="bg-accent text-accent-foreground rounded-full text-[10px] px-2">
                Sale
              </Badge>
            )}
          </div>

          {/* Wishlist */}
          <button
            onClick={handleWishlist}
            className={cn(
              'absolute top-3 right-3 p-2 rounded-full bg-background/80 backdrop-blur-sm transition-all',
              isHovered || isWishlisted ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
            )}
          >
            <Heart className={cn('h-4 w-4', isWishlisted ? 'fill-accent text-accent' : '')} />
          </button>

          {/* Quick View */}
          <button
            className={cn(
              'absolute bottom-3 right-3 p-2 rounded-full bg-background/80 backdrop-blur-sm transition-all',
              isHovered ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
            )}
          >
            <Eye className="h-4 w-4" />
          </button>

          {/* Add to Bag */}
          <div className={cn(
            'absolute bottom-0 left-0 right-0 p-3 transition-all duration-300',
            isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          )}>
            <Button
              onClick={handleAddToCart}
              disabled={addedToCart}
              className="w-full h-10 rounded-full text-sm"
            >
              {addedToCart ? 'Added to Bag' : 'Add to Bag'}
            </Button>
          </div>
        </div>

        {/* Product Info */}
        <div className="space-y-1.5">
          {/* Category */}
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
            {product.category || 'Beauty'}
          </p>

          {/* Title */}
          <h3 className="text-sm font-medium line-clamp-2">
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
                      'h-3 w-3',
                      i < Math.floor(product.rating!) 
                        ? 'fill-amber-400 text-amber-400' 
                        : 'fill-muted text-muted'
                    )} 
                  />
                ))}
              </div>
              <span className="text-[11px] text-muted-foreground">
                ({product.reviewCount?.toLocaleString() || 0})
              </span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">${product.price.toFixed(2)}</span>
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
