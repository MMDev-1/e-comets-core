// ELECTRONICS - Data-Dense, Spec-Heavy, Rating-Forward
// Inspiration: Amazon, Best Buy - compact, spec-driven, comparison-focused

import { memo, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ShoppingCart, Check, Star, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ProductCardProps } from '../types';

export const ElectronicsProductCard = memo(function ElectronicsProductCard({
  product,
  storeSlug,
  onAddToCart,
  className,
}: ProductCardProps) {
  const [imageError, setImageError] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  const mainImage = imageError || !product.images?.[0] ? '/placeholder.svg' : product.images[0];
  const hasDiscount = product.compareAtPrice && product.compareAtPrice > product.price;
  const discountPercent = hasDiscount ? Math.round((1 - product.price / product.compareAtPrice!) * 100) : 0;

  const handleAddToCart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onAddToCart?.(product);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  }, [onAddToCart, product]);

  return (
    <Link to={`/store/${storeSlug}/product/${product.slug}`} className={cn('group block', className)}>
      <div className="border border-border rounded-lg overflow-hidden bg-card hover:shadow-lg transition-shadow">
        {/* Image - 4:3 Landscape, Product-Focused */}
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          <img
            src={mainImage}
            alt={product.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className="absolute inset-0 w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-300"
          />

          {/* Deal Badges */}
          {hasDiscount && (
            <div className="absolute top-2 left-2">
              <Badge className="bg-destructive text-destructive-foreground font-bold">
                -{discountPercent}%
              </Badge>
            </div>
          )}
          {product.tags?.includes('Bestseller') && (
            <div className="absolute top-2 right-2">
              <Badge className="bg-amber-500 text-white">
                <Zap className="h-3 w-3 mr-1" />
                Bestseller
              </Badge>
            </div>
          )}
        </div>

        {/* Product Info - Dense, Spec-Forward */}
        <div className="p-3 space-y-2">
          {/* Category */}
          {product.category && (
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
              {product.category}
            </p>
          )}

          {/* Title */}
          <h3 className="text-sm font-semibold leading-tight line-clamp-2 min-h-[2.5rem]">
            {product.name}
          </h3>

          {/* Rating - Prominent */}
          {product.rating && (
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
              <span className="text-xs text-muted-foreground">
                ({product.reviewCount?.toLocaleString() || 0})
              </span>
            </div>
          )}

          {/* Specs Preview */}
          {product.specs && product.specs.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {product.specs.slice(0, 2).map((spec, i) => (
                <span key={i} className="text-[10px] bg-muted px-1.5 py-0.5 rounded">
                  {spec}
                </span>
              ))}
            </div>
          )}

          {/* Price - Prominent */}
          <div className="flex items-baseline gap-2 pt-1">
            <span className="text-lg font-bold text-primary">
              ${product.price.toFixed(2)}
            </span>
            {hasDiscount && (
              <span className="text-sm text-muted-foreground line-through">
                ${product.compareAtPrice!.toFixed(2)}
              </span>
            )}
          </div>

          {/* Add to Cart Button */}
          <Button
            onClick={handleAddToCart}
            disabled={addedToCart}
            className="w-full h-9 mt-2 rounded-md text-sm font-semibold"
            variant={addedToCart ? "secondary" : "default"}
          >
            {addedToCart ? (
              <>
                <Check className="h-4 w-4 mr-1" />
                Added
              </>
            ) : (
              <>
                <ShoppingCart className="h-4 w-4 mr-1" />
                Add to Cart
              </>
            )}
          </Button>
        </div>
      </div>
    </Link>
  );
});
