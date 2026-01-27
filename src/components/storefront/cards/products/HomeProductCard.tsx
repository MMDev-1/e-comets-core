// HOME - Room Context, Dimensions, Lifestyle
// Inspiration: Wayfair, West Elm - lifestyle imagery, dimension-forward

import { memo, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, Eye, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ProductCardProps } from '../types';

export const HomeProductCard = memo(function HomeProductCard({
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
      className={cn('group', className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/store/${storeSlug}/product/${product.slug}`} className="block">
        {/* Image - 4:3 Landscape, Room Context */}
        <div className="relative aspect-[4/3] overflow-hidden bg-muted rounded-lg mb-3">
          <img
            src={mainImage}
            alt={product.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {/* Badges */}
          {hasDiscount && (
            <div className="absolute top-3 left-3">
              <Badge className="bg-accent text-accent-foreground">
                Sale
              </Badge>
            </div>
          )}

          {/* Wishlist */}
          <button
            onClick={handleWishlist}
            className={cn(
              'absolute top-3 right-3 p-2 rounded-full bg-background/80 backdrop-blur-sm transition-all',
              isHovered || isWishlisted ? 'opacity-100' : 'opacity-0'
            )}
          >
            <Heart className={cn('h-4 w-4', isWishlisted ? 'fill-accent text-accent' : '')} />
          </button>

          {/* Quick View & Add to Cart */}
          <div className={cn(
            'absolute bottom-0 left-0 right-0 p-3 flex gap-2 transition-all duration-300',
            isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          )}>
            <Button
              onClick={handleAddToCart}
              disabled={addedToCart}
              className="flex-1 h-9 rounded-md text-sm"
            >
              {addedToCart ? 'Added' : 'Add to Cart'}
            </Button>
            <Button variant="secondary" size="icon" className="h-9 w-9 rounded-md">
              <Eye className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Product Info */}
        <div className="space-y-1.5">
          <h3 className="text-sm font-medium line-clamp-2">
            {product.name}
          </h3>

          {/* Rating */}
          {product.rating && (
            <div className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              <span className="text-xs font-medium">{product.rating}</span>
              <span className="text-[10px] text-muted-foreground">
                ({product.reviewCount})
              </span>
            </div>
          )}

          {/* Dimensions/Specs */}
          {product.specs && product.specs.length > 0 && (
            <p className="text-[11px] text-muted-foreground">
              {product.specs[0]}
            </p>
          )}

          {/* Price */}
          <div className="flex items-center gap-2">
            <span className="text-base font-semibold">${product.price.toFixed(2)}</span>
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
