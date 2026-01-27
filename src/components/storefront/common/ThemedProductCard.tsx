// Unified Theme-Aware Product Card Component
// Optimized for conversion with hover effects, quick actions, and badges
import { useState, memo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ThemeId } from '@/themes/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, ShoppingBag, Eye, Star, Check } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { cn } from '@/lib/utils';

interface ProductCardProps {
  product: {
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
    shortDescription?: string;
  };
  storeSlug: string;
  themeId: ThemeId;
  showQuickAdd?: boolean;
  showWishlist?: boolean;
  showRating?: boolean;
  priority?: boolean; // For LCP optimization
}

export const ThemedProductCard = memo(function ThemedProductCard({
  product,
  storeSlug,
  themeId,
  showQuickAdd = true,
  showWishlist = true,
  showRating = false,
  priority = false,
}: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [imageError, setImageError] = useState(false);
  const { addToCart } = useCart();

  // Safe image handling with fallback
  const mainImage = imageError || !product.images?.[0] ? '/placeholder.svg' : product.images[0];
  const hoverImage = product.images?.[1] || mainImage;
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;
  const discountPercent = hasDiscount 
    ? Math.round((1 - product.price / product.compareAtPrice!) * 100)
    : 0;

  const handleAddToCart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image: mainImage,
    });
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  }, [addToCart, product, mainImage]);

  const handleWishlist = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWishlisted(prev => !prev);
  }, []);

  // Get theme-specific styles
  const getCardStyles = () => {
    switch (themeId) {
      case 'fashion':
        return {
          wrapper: 'group',
          image: 'aspect-[3/4]',
          title: 'text-sm font-medium tracking-wide uppercase',
          price: 'text-sm font-semibold',
          button: 'rounded-none bg-foreground text-background hover:bg-foreground/90',
        };
      case 'cosmetics':
        return {
          wrapper: 'group',
          image: 'aspect-square rounded-xl',
          title: 'text-sm font-medium',
          price: 'text-sm font-semibold',
          button: 'rounded-full bg-primary text-primary-foreground',
        };
      case 'electronics':
        return {
          wrapper: 'group border border-border rounded-md overflow-hidden bg-card',
          image: 'aspect-[4/3]',
          title: 'text-xs font-semibold leading-tight line-clamp-2',
          price: 'text-base font-bold text-primary',
          button: 'rounded bg-primary text-primary-foreground',
        };
      case 'food':
        return {
          wrapper: 'group',
          image: 'aspect-square rounded-lg',
          title: 'text-sm font-medium',
          price: 'text-base font-bold text-primary',
          button: 'rounded-lg bg-primary text-primary-foreground',
        };
      case 'health':
        return {
          wrapper: 'group',
          image: 'aspect-[3/4]',
          title: 'text-sm font-light tracking-widest uppercase',
          price: 'text-sm font-medium',
          button: 'rounded-none border border-foreground bg-transparent text-foreground hover:bg-foreground hover:text-background',
        };
      case 'home':
        return {
          wrapper: 'group',
          image: 'aspect-square rounded-lg',
          title: 'text-sm font-medium',
          price: 'text-base font-semibold',
          button: 'rounded-lg bg-primary text-primary-foreground',
        };
      case 'toys':
        return {
          wrapper: 'group',
          image: 'aspect-square rounded-2xl',
          title: 'text-sm font-bold',
          price: 'text-base font-bold text-primary',
          button: 'rounded-full bg-primary text-primary-foreground',
        };
      default:
        return {
          wrapper: 'group',
          image: 'aspect-[3/4]',
          title: 'text-sm font-medium',
          price: 'text-sm font-semibold',
          button: 'bg-primary text-primary-foreground',
        };
    }
  };

  const styles = getCardStyles();

  const getBadgeColor = (badge: string) => {
    const b = badge.toLowerCase();
    if (b === 'bestseller') return 'bg-foreground text-background';
    if (b === 'new') return 'bg-primary text-primary-foreground';
    if (b === 'sale') return 'bg-destructive text-destructive-foreground';
    if (b === 'trending') return 'bg-accent text-accent-foreground';
    if (b === 'eco' || b === 'limited') return 'bg-success text-white';
    return 'bg-muted text-muted-foreground';
  };

  return (
    <div 
      className={cn(styles.wrapper, 'relative')}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Link to={`/store/${storeSlug}/product/${product.slug}`} className="block">
        {/* Image Container */}
        <div className={cn('relative overflow-hidden bg-muted mb-3', styles.image)}>
          {/* Main Image */}
          <img
            src={mainImage}
            alt={product.name}
            loading={priority ? 'eager' : 'lazy'}
            decoding={priority ? 'sync' : 'async'}
            onError={() => setImageError(true)}
            className={cn(
              'absolute inset-0 w-full h-full object-cover transition-all duration-500',
              isHovered && product.images?.length > 1 && !imageError ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
            )}
          />
          {/* Hover Image */}
          {product.images?.length > 1 && !imageError && (
            <img
              src={hoverImage}
              alt={product.name}
              loading="lazy"
              onError={() => setImageError(true)}
              className={cn(
                'absolute inset-0 w-full h-full object-cover transition-all duration-500',
                isHovered ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
              )}
            />
          )}

          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {hasDiscount && (
              <Badge className="bg-destructive text-destructive-foreground text-[10px] px-1.5 py-0.5">
                -{discountPercent}%
              </Badge>
            )}
            {product.badges?.slice(0, 2).map((badge, i) => (
              <Badge key={i} className={cn('text-[10px] px-1.5 py-0.5', getBadgeColor(badge))}>
                {badge.charAt(0).toUpperCase() + badge.slice(1)}
              </Badge>
            ))}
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

          {/* Quick Actions */}
          {showQuickAdd && (
            <div className={cn(
              'absolute bottom-0 left-0 right-0 p-3 transition-all duration-300',
              isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            )}>
              <Button
                size="sm"
                className={cn('w-full h-9 text-xs font-medium gap-1.5', styles.button)}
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
          <h3 className={cn(styles.title, 'line-clamp-2 group-hover:underline')}>
            {product.name}
          </h3>

          {/* Price */}
          <div className="flex items-center gap-2">
            <span className={styles.price}>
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

export default ThemedProductCard;
