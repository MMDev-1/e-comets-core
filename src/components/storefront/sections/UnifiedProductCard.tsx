// Unified Product Card - Production-Ready, Theme-Aware
// Uses CSS tokens for all styling, no hardcoded colors

import { memo, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ThemeId } from '@/themes/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, ShoppingBag, Check, Star, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ProductData {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  rating?: number;
  reviewCount?: number;
  tags?: string[];
  category?: string;
}

interface UnifiedProductCardProps {
  product: ProductData;
  storeSlug: string;
  themeId: ThemeId;
  onAddToCart?: (product: ProductData) => void;
  onWishlist?: (product: ProductData) => void;
  showQuickAdd?: boolean;
  showWishlist?: boolean;
  showRating?: boolean;
  className?: string;
}

// Theme-specific visual configurations
const themeStyles: Record<ThemeId, {
  cardClass: string;
  imageAspect: string;
  titleClass: string;
  priceClass: string;
  buttonStyle: string;
  imageRadius: string;
  hoverEffect: string;
}> = {
  fashion: {
    cardClass: 'group',
    imageAspect: 'aspect-[3/4]',
    titleClass: 'text-sm font-medium tracking-wide',
    priceClass: 'text-sm font-semibold',
    buttonStyle: 'rounded-none',
    imageRadius: 'rounded-sm',
    hoverEffect: 'group-hover:scale-105',
  },
  cosmetics: {
    cardClass: 'group',
    imageAspect: 'aspect-square',
    titleClass: 'text-sm font-medium',
    priceClass: 'text-sm font-semibold text-primary',
    buttonStyle: 'rounded-full',
    imageRadius: 'rounded-lg',
    hoverEffect: 'group-hover:scale-110',
  },
  electronics: {
    cardClass: 'group border border-border rounded-lg overflow-hidden bg-card shadow-sm hover:shadow-md transition-shadow',
    imageAspect: 'aspect-[4/3]',
    titleClass: 'text-sm font-semibold leading-tight line-clamp-2',
    priceClass: 'text-lg font-bold text-primary',
    buttonStyle: 'rounded-md',
    imageRadius: 'rounded-none',
    hoverEffect: 'group-hover:scale-102',
  },
  food: {
    cardClass: 'group',
    imageAspect: 'aspect-square',
    titleClass: 'text-sm font-medium',
    priceClass: 'text-base font-bold text-primary',
    buttonStyle: 'rounded-lg',
    imageRadius: 'rounded-xl',
    hoverEffect: 'group-hover:scale-105',
  },
  health: {
    cardClass: 'group',
    imageAspect: 'aspect-[3/4]',
    titleClass: 'text-sm font-light tracking-widest uppercase',
    priceClass: 'text-sm font-medium tracking-wide',
    buttonStyle: 'rounded-none border border-foreground bg-transparent text-foreground hover:bg-foreground hover:text-background',
    imageRadius: 'rounded-none',
    hoverEffect: 'group-hover:scale-103',
  },
  home: {
    cardClass: 'group',
    imageAspect: 'aspect-square',
    titleClass: 'text-sm font-medium',
    priceClass: 'text-base font-semibold',
    buttonStyle: 'rounded-lg',
    imageRadius: 'rounded-lg',
    hoverEffect: 'group-hover:scale-105',
  },
  toys: {
    cardClass: 'group',
    imageAspect: 'aspect-square',
    titleClass: 'text-sm font-bold',
    priceClass: 'text-base font-bold text-primary',
    buttonStyle: 'rounded-full',
    imageRadius: 'rounded-2xl',
    hoverEffect: 'group-hover:scale-110 group-hover:rotate-1',
  },
};

export const UnifiedProductCard = memo(function UnifiedProductCard({
  product,
  storeSlug,
  themeId,
  onAddToCart,
  onWishlist,
  showQuickAdd = true,
  showWishlist = true,
  showRating = false,
  className,
}: UnifiedProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [imageError, setImageError] = useState(false);

  const styles = themeStyles[themeId] || themeStyles.fashion;
  
  // Safe image handling
  const mainImage = imageError || !product.images?.[0] ? '/placeholder.svg' : product.images[0];
  const hoverImage = product.images?.[1] || mainImage;
  
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;
  const discountPercent = hasDiscount 
    ? Math.round((1 - product.price / product.compareAtPrice!) * 100)
    : 0;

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
      className={cn(styles.cardClass, 'relative', className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/store/${storeSlug}/product/${product.slug}`} className="block">
        {/* Image Container */}
        <div className={cn('relative overflow-hidden bg-muted mb-3', styles.imageAspect, styles.imageRadius)}>
          {/* Main Image */}
          <img
            src={mainImage}
            alt={product.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className={cn(
              'absolute inset-0 w-full h-full object-cover transition-all duration-500',
              styles.hoverEffect,
              isHovered && product.images?.length > 1 ? 'opacity-0' : 'opacity-100'
            )}
          />
          
          {/* Hover Image */}
          {product.images?.length > 1 && !imageError && (
            <img
              src={hoverImage}
              alt={product.name}
              loading="lazy"
              className={cn(
                'absolute inset-0 w-full h-full object-cover transition-opacity duration-500',
                isHovered ? 'opacity-100' : 'opacity-0'
              )}
            />
          )}

          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1.5">
            {hasDiscount && (
              <Badge className="bg-destructive text-destructive-foreground text-xs px-2 py-0.5 font-medium">
                -{discountPercent}%
              </Badge>
            )}
            {product.tags?.includes('New') && (
              <Badge className="bg-primary text-primary-foreground text-xs px-2 py-0.5 font-medium">
                New
              </Badge>
            )}
            {product.tags?.includes('Bestseller') && (
              <Badge variant="secondary" className="text-xs px-2 py-0.5 font-medium">
                Bestseller
              </Badge>
            )}
          </div>

          {/* Wishlist Button */}
          {showWishlist && (
            <button
              onClick={handleWishlist}
              className={cn(
                'absolute top-2 right-2 p-2.5 rounded-full bg-background/90 backdrop-blur-sm transition-all duration-200',
                'hover:bg-background hover:scale-110 shadow-sm',
                isHovered || isWishlisted ? 'opacity-100' : 'opacity-0'
              )}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              <Heart 
                className={cn(
                  'h-4 w-4 transition-colors',
                  isWishlisted ? 'fill-destructive text-destructive' : 'text-foreground'
                )} 
              />
            </button>
          )}

          {/* Quick Actions */}
          {showQuickAdd && (
            <div className={cn(
              'absolute bottom-0 left-0 right-0 p-3 transition-all duration-300',
              isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            )}>
              <Button
                size="sm"
                className={cn(
                  'w-full h-10 text-sm font-medium gap-2',
                  'bg-primary text-primary-foreground hover:bg-primary/90',
                  styles.buttonStyle
                )}
                onClick={handleAddToCart}
                disabled={addedToCart}
              >
                {addedToCart ? (
                  <>
                    <Check className="h-4 w-4" />
                    Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    Add to Cart
                  </>
                )}
              </Button>
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className={cn(
          'space-y-1.5',
          themeId === 'electronics' && 'p-3'
        )}>
          {/* Rating */}
          {showRating && product.rating && (
            <div className="flex items-center gap-1.5">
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
              {product.reviewCount && (
                <span className="text-xs text-muted-foreground">
                  ({product.reviewCount.toLocaleString()})
                </span>
              )}
            </div>
          )}

          {/* Category - for electronics */}
          {themeId === 'electronics' && product.category && (
            <p className="text-xs text-muted-foreground uppercase tracking-wide">
              {product.category}
            </p>
          )}

          {/* Title */}
          <h3 className={cn(styles.titleClass, 'group-hover:text-primary transition-colors')}>
            {product.name}
          </h3>

          {/* Price */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className={styles.priceClass}>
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
