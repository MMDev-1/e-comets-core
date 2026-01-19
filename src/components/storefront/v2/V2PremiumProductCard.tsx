// V2 Premium Product Card - Luxury fashion card with size swatches on hover
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface V2PremiumProductCardProps {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  sizes?: string[];
  isNew?: boolean;
  isSale?: boolean;
  inStock?: boolean;
  onAddToWishlist?: (id: string) => void;
  onSelectSize?: (id: string, size: string) => void;
  isWishlisted?: boolean;
  className?: string;
}

export function V2PremiumProductCard({
  id,
  name,
  slug,
  price,
  compareAtPrice,
  images,
  sizes = [],
  isNew = false,
  isSale = false,
  inStock = true,
  onAddToWishlist,
  onSelectSize,
  isWishlisted = false,
  className,
}: V2PremiumProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  const discount = compareAtPrice
    ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
    : 0;

  const handleSizeClick = (size: string) => {
    setSelectedSize(size);
    onSelectSize?.(id, size);
  };

  return (
    <motion.div
      className={cn('group relative flex flex-col', className)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setSelectedSize(null);
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Image Container */}
      <div className="relative aspect-[3/4] overflow-hidden bg-muted">
        <a href={`/products/${slug}`} className="block w-full h-full">
          {/* Main Image */}
          <motion.img
            src={images[0] || '/placeholder.svg'}
            alt={name}
            className="absolute inset-0 w-full h-full object-cover"
            animate={{ opacity: isHovered && images.length > 1 ? 0 : 1 }}
            transition={{ duration: 0.4 }}
          />
          {/* Hover Image */}
          {images.length > 1 && (
            <motion.img
              src={images[1]}
              alt={`${name} - alternate`}
              className="absolute inset-0 w-full h-full object-cover"
              initial={{ opacity: 0 }}
              animate={{ opacity: isHovered ? 1 : 0 }}
              transition={{ duration: 0.4 }}
            />
          )}
        </a>

        {/* Badges - Top Left */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {isNew && (
            <Badge className="bg-foreground text-background font-medium text-[10px] tracking-wider uppercase px-2.5 py-1 rounded-none">
              New
            </Badge>
          )}
          {isSale && discount > 0 && (
            <Badge className="bg-destructive text-destructive-foreground font-medium text-[10px] tracking-wider uppercase px-2.5 py-1 rounded-none">
              -{discount}%
            </Badge>
          )}
        </div>

        {/* Wishlist - Top Right */}
        <button
          onClick={(e) => {
            e.preventDefault();
            onAddToWishlist?.(id);
          }}
          className={cn(
            'absolute top-3 right-3 z-10 p-2 rounded-full transition-all duration-200',
            'bg-background/80 backdrop-blur-sm hover:bg-background',
            isWishlisted && 'text-red-500'
          )}
        >
          <Heart
            className={cn('h-4 w-4', isWishlisted && 'fill-current')}
          />
        </button>

        {/* Size Swatches - Appear on Hover */}
        <AnimatePresence>
          {isHovered && sizes.length > 0 && inStock && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.2 }}
              className="absolute bottom-3 left-3 right-3 z-10"
            >
              <div className="flex justify-center gap-1 flex-wrap">
                {sizes.map((size) => (
                  <Button
                    key={size}
                    size="sm"
                    variant={selectedSize === size ? 'default' : 'secondary'}
                    className={cn(
                      'h-8 min-w-[36px] px-2 text-xs font-medium rounded-none',
                      'bg-background/90 backdrop-blur-sm border-0',
                      'hover:bg-foreground hover:text-background',
                      selectedSize === size && 'bg-foreground text-background'
                    )}
                    onClick={(e) => {
                      e.preventDefault();
                      handleSizeClick(size);
                    }}
                  >
                    {size}
                  </Button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Out of Stock Overlay */}
        {!inStock && (
          <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
            <span className="text-sm font-medium text-foreground/70 uppercase tracking-wider">
              Sold Out
            </span>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="pt-4 space-y-2">
        {/* Sizes Preview (when not hovered) */}
        {sizes.length > 0 && !isHovered && (
          <p className="text-[11px] text-muted-foreground tracking-wider">
            {sizes.join('-')}
          </p>
        )}
        {/* Selected size indicator */}
        {selectedSize && isHovered && (
          <p className="text-[11px] text-muted-foreground tracking-wider">
            Size: {selectedSize}
          </p>
        )}
        {/* Spacer when no sizes */}
        {sizes.length === 0 && <div className="h-4" />}

        {/* Name */}
        <a href={`/products/${slug}`}>
          <h3 className="font-semibold text-foreground text-sm leading-snug line-clamp-2 hover:underline">
            {name}
          </h3>
        </a>

        {/* Price */}
        <div className="flex items-center gap-2">
          <span className="font-semibold text-foreground">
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

export default V2PremiumProductCard;
