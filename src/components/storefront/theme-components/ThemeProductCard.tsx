// Unified Product Card - Single Component, Theme-Aware Styling
// Uses CSS tokens for all visual differences between themes

import { memo, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ThemeId } from '@/themes/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, ShoppingBag, Check, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  rating?: number;
  reviewCount?: number;
  tags?: string[];
  badges?: string[];
  category?: string;
}

interface ThemeProductCardProps {
  product: ProductCardData;
  storeSlug: string;
  themeId: ThemeId;
  onAddToCart?: (product: ProductCardData) => void;
  onWishlist?: (product: ProductCardData) => void;
  showQuickAdd?: boolean;
  showWishlist?: boolean;
  showRating?: boolean;
  priority?: boolean;
  className?: string;
}

// Theme-specific visual configurations (no hardcoded colors)
const themeStyles: Record<ThemeId, {
  cardClass: string;
  imageAspect: string;
  titleClass: string;
  priceClass: string;
  buttonClass: string;
  badgePosition: string;
  hoverEffect: string;
}> = {
  fashion: {
    cardClass: 'group',
    imageAspect: 'aspect-[3/4]',
    titleClass: 'text-sm font-medium tracking-wide uppercase',
    priceClass: 'text-sm font-semibold',
    buttonClass: 'rounded-none',
    badgePosition: 'top-2 left-2',
    hoverEffect: 'group-hover:scale-105',
  },
  cosmetics: {
    cardClass: 'group',
    imageAspect: 'aspect-square',
    titleClass: 'text-sm font-medium',
    priceClass: 'text-sm font-semibold',
    buttonClass: 'rounded-full',
    badgePosition: 'top-3 left-3',
    hoverEffect: 'group-hover:scale-110',
  },
  electronics: {
    cardClass: 'group border border-border rounded-md overflow-hidden bg-card',
    imageAspect: 'aspect-[4/3]',
    titleClass: 'text-xs font-semibold leading-tight line-clamp-2',
    priceClass: 'text-base font-bold text-primary',
    buttonClass: 'rounded',
    badgePosition: 'top-2 left-2',
    hoverEffect: 'group-hover:scale-102',
  },
  food: {
    cardClass: 'group',
    imageAspect: 'aspect-square',
    titleClass: 'text-sm font-medium',
    priceClass: 'text-base font-bold text-primary',
    buttonClass: 'rounded-lg',
    badgePosition: 'top-2 left-2',
    hoverEffect: 'group-hover:scale-105',
  },
  health: {
    cardClass: 'group',
    imageAspect: 'aspect-[3/4]',
    titleClass: 'text-sm font-light tracking-widest uppercase',
    priceClass: 'text-sm font-medium',
    buttonClass: 'rounded-none border border-foreground bg-transparent text-foreground hover:bg-foreground hover:text-background',
    badgePosition: 'top-3 left-3',
    hoverEffect: 'group-hover:scale-103',
  },
  home: {
    cardClass: 'group',
    imageAspect: 'aspect-square',
    titleClass: 'text-sm font-medium',
    priceClass: 'text-base font-semibold',
    buttonClass: 'rounded-lg',
    badgePosition: 'top-2 left-2',
    hoverEffect: 'group-hover:scale-105',
  },
  toys: {
    cardClass: 'group',
    imageAspect: 'aspect-square',
    titleClass: 'text-sm font-bold',
    priceClass: 'text-base font-bold text-primary',
    buttonClass: 'rounded-full',
    badgePosition: 'top-3 left-3',
    hoverEffect: 'group-hover:scale-110',
  },
};

export const ThemeProductCard = memo(function ThemeProductCard({
  product,
  storeSlug,
  themeId,
  onAddToCart,
  onWishlist,
  showQuickAdd = true,
  showWishlist = true,
  showRating = false,
  priority = false,
  className,
}: ThemeProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [imageError, setImageError] = useState(false);

  const styles = themeStyles[themeId] || themeStyles.fashion;
  const mainImage = imageError || !product.images[0] ? '/placeholder.svg' : product.images[0];
  const hoverImage = product.images[1] || mainImage;
  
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
        <div className={cn('relative overflow-hidden bg-muted mb-3', styles.imageAspect)}>
          {/* Main Image */}
          <img
            src={mainImage}
            alt={product.name}
            loading={priority ? 'eager' : 'lazy'}
            onError={() => setImageError(true)}
            className={cn(
              'absolute inset-0 w-full h-full object-cover transition-all duration-500',
              styles.hoverEffect,
              isHovered && product.images.length > 1 ? 'opacity-0' : 'opacity-100'
            )}
          />
          {/* Hover Image */}
          {product.images.length > 1 && !imageError && (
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
          <div className={cn('absolute flex flex-col gap-1', styles.badgePosition)}>
            {hasDiscount && (
              <Badge className="bg-destructive text-destructive-foreground text-[10px] px-1.5 py-0.5">
                -{discountPercent}%
              </Badge>
            )}
            {product.badges?.slice(0, 2).map((badge, i) => (
              <Badge 
                key={i} 
                variant="secondary"
                className="text-[10px] px-1.5 py-0.5"
              >
                {badge}
              </Badge>
            ))}
            {product.tags?.includes('New') && !product.badges?.includes('New') && (
              <Badge className="bg-primary text-primary-foreground text-[10px] px-1.5 py-0.5">
                New
              </Badge>
            )}
          </div>

          {/* Wishlist Button */}
          {showWishlist && (
            <button
              onClick={handleWishlist}
              className={cn(
                'absolute top-2 right-2 p-2 rounded-full bg-background/80 backdrop-blur-sm transition-all',
                'hover:bg-background hover:scale-110',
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

          {/* Quick Add Button */}
          {showQuickAdd && (
            <div className={cn(
              'absolute bottom-0 left-0 right-0 p-3 transition-all duration-300',
              isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            )}>
              <Button
                size="sm"
                className={cn('w-full h-9 text-xs font-medium gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90', styles.buttonClass)}
                onClick={handleAddToCart}
                disabled={addedToCart}
              >
                {addedToCart ? (
                  <>
                    <Check className="h-4 w-4" />
                    Added
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    Quick Add
                  </>
                )}
              </Button>
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-1.5">
          {/* Rating */}
          {showRating && product.rating && (
            <div className="flex items-center gap-1">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={cn(
                      'h-3 w-3',
                      i < Math.floor(product.rating!) 
                        ? 'fill-warning text-warning' 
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

          {/* Title */}
          <h3 className={cn(styles.titleClass, 'line-clamp-2 group-hover:underline')}>
            {product.name}
          </h3>

          {/* Price */}
          <div className="flex items-center gap-2">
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
