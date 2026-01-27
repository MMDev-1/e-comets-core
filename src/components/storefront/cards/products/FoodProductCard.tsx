// FOOD - Fast-Scan, Price-Forward, Quick Add
// Inspiration: Thrive Market, Instacart - efficient, price-focused, quick add FAB

import { memo, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Plus, Check, Star, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ProductCardProps } from '../types';

export const FoodProductCard = memo(function FoodProductCard({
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
    setTimeout(() => setAddedToCart(false), 1500);
  }, [onAddToCart, product]);

  return (
    <Link to={`/store/${storeSlug}/product/${product.slug}`} className={cn('group block', className)}>
      <div className="relative">
        {/* Image - Square, Product Shot */}
        <div className="relative aspect-square overflow-hidden bg-muted rounded-xl mb-3">
          <img
            src={mainImage}
            alt={product.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />

          {/* Discount Ribbon */}
          {hasDiscount && (
            <div className="absolute top-0 left-0 bg-destructive text-destructive-foreground px-3 py-1 text-xs font-bold rounded-br-lg">
              -{discountPercent}%
            </div>
          )}

          {/* Organic/Special Tags */}
          {product.tags?.includes('Organic') && (
            <div className="absolute top-2 right-2">
              <Badge className="bg-primary text-primary-foreground text-[10px]">
                Organic
              </Badge>
            </div>
          )}

          {/* Quick Add Button */}
          <button
            onClick={handleAddToCart}
            className={cn(
              'absolute bottom-2 right-2 p-2.5 rounded-full bg-primary text-primary-foreground shadow-lg transition-all',
              'hover:scale-110 active:scale-95',
              addedToCart && 'bg-green-600'
            )}
          >
            {addedToCart ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
          </button>
        </div>

        {/* Product Info */}
        <div className="space-y-1">
          {/* Category */}
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
            {product.category}
          </p>

          {/* Title */}
          <h3 className="text-sm font-medium line-clamp-2 min-h-[2.5rem]">
            {product.name}
          </h3>

          {/* Nutrition Info */}
          {product.nutrition && (
            <p className="text-[10px] text-muted-foreground flex items-center gap-1">
              <Info className="h-3 w-3" />
              {product.nutrition}
            </p>
          )}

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

          {/* Price - Prominent */}
          <div className="flex items-baseline gap-2 pt-0.5">
            <span className="text-base font-bold text-primary">
              ${product.price.toFixed(2)}
            </span>
            {hasDiscount && (
              <span className="text-sm text-muted-foreground line-through">
                ${product.compareAtPrice!.toFixed(2)}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
});
