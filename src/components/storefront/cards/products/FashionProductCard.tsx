// FASHION - Editorial, Lifestyle, Image-Swap
// Inspiration: Zara, ASOS - spacious, minimal, image-forward

import { memo, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Heart } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ProductCardProps } from '../types';

export const FashionProductCard = memo(function FashionProductCard({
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
  const hoverImage = product.images?.[1] || mainImage;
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
        {/* Image - 3:4 Portrait, Image Swap on Hover */}
        <div className="relative aspect-[3/4] overflow-hidden bg-muted mb-4">
          <img
            src={mainImage}
            alt={product.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className={cn(
              'absolute inset-0 w-full h-full object-cover transition-all duration-700',
              'group-hover:scale-105',
              isHovered && product.images?.length > 1 ? 'opacity-0' : 'opacity-100'
            )}
          />
          {product.images?.length > 1 && !imageError && (
            <img
              src={hoverImage}
              alt={product.name}
              loading="lazy"
              className={cn(
                'absolute inset-0 w-full h-full object-cover transition-opacity duration-700',
                isHovered ? 'opacity-100' : 'opacity-0'
              )}
            />
          )}

          {/* Minimal Badges */}
          {(hasDiscount || product.tags?.includes('New')) && (
            <div className="absolute top-3 left-3 flex flex-col gap-1">
              {product.tags?.includes('New') && (
                <span className="text-[10px] uppercase tracking-widest font-medium bg-foreground text-background px-2 py-1">
                  New
                </span>
              )}
              {hasDiscount && (
                <span className="text-[10px] uppercase tracking-widest font-medium bg-destructive text-destructive-foreground px-2 py-1">
                  Sale
                </span>
              )}
            </div>
          )}

          {/* Wishlist */}
          <button
            onClick={handleWishlist}
            className={cn(
              'absolute top-3 right-3 p-2 transition-all duration-300',
              isHovered || isWishlisted ? 'opacity-100' : 'opacity-0'
            )}
          >
            <Heart className={cn('h-5 w-5', isWishlisted ? 'fill-foreground' : '')} />
          </button>

          {/* Hover Add to Cart */}
          <div className={cn(
            'absolute bottom-0 left-0 right-0 p-4 transition-all duration-300',
            isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          )}>
            <Button
              onClick={handleAddToCart}
              disabled={addedToCart}
              className="w-full h-11 rounded-none text-xs uppercase tracking-widest font-medium"
            >
              {addedToCart ? 'Added' : 'Add to Bag'}
            </Button>
          </div>
        </div>

        {/* Product Info - Minimal, Clean */}
        <div className="space-y-1">
          <h3 className="text-sm font-normal tracking-wide line-clamp-1 group-hover:underline">
            {product.name}
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">${product.price.toFixed(2)}</span>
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
