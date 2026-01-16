// V2 Product Card - Badges, quick view, wishlist, variants
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Eye, ShoppingCart, Star, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export interface V2ProductCardProps {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  rating?: number;
  reviewCount?: number;
  badges?: Array<{ text: string; variant: 'sale' | 'new' | 'hot' | 'limited' }>;
  variants?: Array<{ id: string; name: string; color?: string }>;
  inStock?: boolean;
  onQuickView?: (id: string) => void;
  onAddToWishlist?: (id: string) => void;
  onAddToCart?: (id: string, variantId?: string) => void;
  isWishlisted?: boolean;
  showQuickView?: boolean;
  showWishlist?: boolean;
  className?: string;
}

export function V2ProductCard({
  id,
  name,
  slug,
  price,
  compareAtPrice,
  images,
  rating,
  reviewCount,
  badges = [],
  variants = [],
  inStock = true,
  onQuickView,
  onAddToWishlist,
  onAddToCart,
  isWishlisted = false,
  showQuickView = true,
  showWishlist = true,
  className,
}: V2ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<string | null>(null);
  const [imageIndex, setImageIndex] = useState(0);

  const discount = compareAtPrice 
    ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100) 
    : 0;

  const badgeColors = {
    sale: 'bg-destructive text-destructive-foreground',
    new: 'bg-primary text-primary-foreground',
    hot: 'bg-orange-500 text-white',
    limited: 'bg-amber-500 text-white',
  };

  return (
    <motion.div
      className={cn(
        'group relative flex flex-col rounded-lg overflow-hidden bg-card border border-border transition-shadow',
        isHovered && 'shadow-lg',
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setImageIndex(0);
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden bg-muted">
        <a href={`/products/${slug}`}>
          <motion.img
            src={images[imageIndex] || '/placeholder.svg'}
            alt={name}
            className="w-full h-full object-cover"
            animate={{ scale: isHovered ? 1.05 : 1 }}
            transition={{ duration: 0.4 }}
          />
          {/* Second image on hover */}
          {images.length > 1 && (
            <motion.img
              src={images[1]}
              alt={`${name} - alternate`}
              className="absolute inset-0 w-full h-full object-cover"
              initial={{ opacity: 0 }}
              animate={{ opacity: isHovered ? 1 : 0 }}
              transition={{ duration: 0.3 }}
            />
          )}
        </a>

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {discount > 0 && (
            <Badge className={badgeColors.sale}>-{discount}%</Badge>
          )}
          {badges.map((badge, idx) => (
            <Badge key={idx} className={badgeColors[badge.variant]}>
              {badge.text}
            </Badge>
          ))}
          {!inStock && (
            <Badge variant="secondary">Out of Stock</Badge>
          )}
        </div>

        {/* Quick Actions */}
        <motion.div
          className="absolute top-2 right-2 flex flex-col gap-2"
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: isHovered ? 1 : 0, x: isHovered ? 0 : 10 }}
          transition={{ duration: 0.2 }}
        >
          {showWishlist && (
            <Button
              size="icon"
              variant="secondary"
              className="h-9 w-9 rounded-full shadow-md"
              onClick={(e) => {
                e.preventDefault();
                onAddToWishlist?.(id);
              }}
            >
              <Heart
                className={cn('h-4 w-4', isWishlisted && 'fill-current text-red-500')}
              />
            </Button>
          )}
          {showQuickView && (
            <Button
              size="icon"
              variant="secondary"
              className="h-9 w-9 rounded-full shadow-md"
              onClick={(e) => {
                e.preventDefault();
                onQuickView?.(id);
              }}
            >
              <Eye className="h-4 w-4" />
            </Button>
          )}
        </motion.div>

        {/* Add to Cart Overlay */}
        <motion.div
          className="absolute bottom-0 left-0 right-0 p-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 20 }}
          transition={{ duration: 0.2 }}
        >
          <Button
            className="w-full shadow-lg"
            disabled={!inStock}
            onClick={(e) => {
              e.preventDefault();
              onAddToCart?.(id, selectedVariant || undefined);
            }}
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            {inStock ? 'Add to Cart' : 'Out of Stock'}
          </Button>
        </motion.div>
      </div>

      {/* Product Info */}
      <div className="flex-1 p-4 flex flex-col">
        {/* Rating */}
        {rating !== undefined && (
          <div className="flex items-center gap-1 mb-2">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={cn(
                    'h-3.5 w-3.5',
                    star <= rating
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-muted-foreground'
                  )}
                />
              ))}
            </div>
            {reviewCount !== undefined && (
              <span className="text-xs text-muted-foreground">({reviewCount})</span>
            )}
          </div>
        )}

        {/* Name */}
        <a href={`/products/${slug}`} className="group-hover:text-primary transition-colors">
          <h3 className="font-medium text-foreground line-clamp-2 mb-2">{name}</h3>
        </a>

        {/* Variants (Color swatches) */}
        {variants.length > 0 && (
          <div className="flex items-center gap-1.5 mb-3">
            {variants.slice(0, 4).map((variant) => (
              <button
                key={variant.id}
                className={cn(
                  'w-5 h-5 rounded-full border-2 transition-all',
                  selectedVariant === variant.id
                    ? 'border-primary ring-2 ring-primary/20'
                    : 'border-border hover:border-primary/50'
                )}
                style={{ backgroundColor: variant.color || '#ccc' }}
                onClick={() => setSelectedVariant(variant.id)}
                title={variant.name}
              >
                {selectedVariant === variant.id && (
                  <Check className="h-3 w-3 text-white mx-auto" />
                )}
              </button>
            ))}
            {variants.length > 4 && (
              <span className="text-xs text-muted-foreground">+{variants.length - 4}</span>
            )}
          </div>
        )}

        {/* Price */}
        <div className="mt-auto flex items-center gap-2">
          <span className="text-lg font-semibold text-foreground">
            ${price.toFixed(2)}
          </span>
          {compareAtPrice && compareAtPrice > price && (
            <span className="text-sm text-muted-foreground line-through">
              ${compareAtPrice.toFixed(2)}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
