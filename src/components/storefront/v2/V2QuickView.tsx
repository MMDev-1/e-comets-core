// V2 Quick View Modal - Product preview with add to cart
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Minus, Plus, Heart, Share2, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export interface V2QuickViewProps {
  isOpen: boolean;
  onClose: () => void;
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    compareAtPrice?: number;
    description?: string;
    images: string[];
    rating?: number;
    reviewCount?: number;
    variants?: Array<{
      id: string;
      name: string;
      options?: Record<string, string>;
      price?: number;
      inStock?: boolean;
    }>;
    options?: Array<{
      name: string;
      values: string[];
    }>;
    inStock?: boolean;
  };
  onAddToCart?: (productId: string, variantId?: string, quantity?: number) => void;
  onAddToWishlist?: (productId: string) => void;
  isWishlisted?: boolean;
}

export function V2QuickView({
  isOpen,
  onClose,
  product,
  onAddToCart,
  onAddToWishlist,
  isWishlisted = false,
}: V2QuickViewProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});

  const discount = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  const handleOptionChange = (optionName: string, value: string) => {
    setSelectedOptions((prev) => ({ ...prev, [optionName]: value }));
  };

  const getSelectedVariant = () => {
    if (!product.variants?.length || !product.options?.length) return null;
    return product.variants.find((variant) =>
      Object.entries(selectedOptions).every(
        ([key, value]) => variant.options?.[key] === value
      )
    );
  };

  const selectedVariant = getSelectedVariant();
  const currentPrice = selectedVariant?.price ?? product.price;
  const isInStock = selectedVariant?.inStock ?? product.inStock ?? true;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl p-0 overflow-hidden">
        <div className="grid md:grid-cols-2 gap-0">
          {/* Image Gallery */}
          <div className="relative bg-muted aspect-square md:aspect-auto">
            <AnimatePresence mode="wait">
              <motion.img
                key={currentImageIndex}
                src={product.images[currentImageIndex] || '/placeholder.svg'}
                alt={product.name}
                className="w-full h-full object-cover"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              />
            </AnimatePresence>

            {/* Navigation Arrows */}
            {product.images.length > 1 && (
              <>
                <Button
                  size="icon"
                  variant="secondary"
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full"
                  onClick={() =>
                    setCurrentImageIndex((prev) =>
                      prev === 0 ? product.images.length - 1 : prev - 1
                    )
                  }
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="secondary"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full"
                  onClick={() =>
                    setCurrentImageIndex((prev) =>
                      prev === product.images.length - 1 ? 0 : prev + 1
                    )
                  }
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </>
            )}

            {/* Thumbnail Dots */}
            {product.images.length > 1 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                {product.images.map((_, idx) => (
                  <button
                    key={idx}
                    className={cn(
                      'w-2 h-2 rounded-full transition-all',
                      idx === currentImageIndex
                        ? 'bg-primary w-6'
                        : 'bg-white/60 hover:bg-white/80'
                    )}
                    onClick={() => setCurrentImageIndex(idx)}
                  />
                ))}
              </div>
            )}

            {/* Discount Badge */}
            {discount > 0 && (
              <Badge className="absolute top-4 left-4 bg-destructive text-destructive-foreground">
                -{discount}%
              </Badge>
            )}
          </div>

          {/* Product Info */}
          <div className="p-6 md:p-8 flex flex-col">
            {/* Close Button */}
            <Button
              size="icon"
              variant="ghost"
              className="absolute top-4 right-4"
              onClick={onClose}
            >
              <X className="h-4 w-4" />
            </Button>

            {/* Rating */}
            {product.rating !== undefined && (
              <div className="flex items-center gap-2 mb-3">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={cn(
                        'h-4 w-4',
                        star <= product.rating!
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-muted-foreground'
                      )}
                    />
                  ))}
                </div>
                {product.reviewCount !== undefined && (
                  <span className="text-sm text-muted-foreground">
                    ({product.reviewCount} reviews)
                  </span>
                )}
              </div>
            )}

            {/* Name */}
            <h2 className="text-2xl font-bold text-foreground mb-2">{product.name}</h2>

            {/* Price */}
            <div className="flex items-center gap-3 mb-4">
              <span className="text-2xl font-bold text-primary">
                ${currentPrice.toFixed(2)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="text-lg text-muted-foreground line-through">
                  ${product.compareAtPrice.toFixed(2)}
                </span>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <p className="text-muted-foreground mb-6 line-clamp-3">
                {product.description}
              </p>
            )}

            {/* Options */}
            {product.options?.map((option) => (
              <div key={option.name} className="mb-4">
                <label className="text-sm font-medium text-foreground mb-2 block">
                  {option.name}
                </label>
                <div className="flex flex-wrap gap-2">
                  {option.values.map((value) => (
                    <Button
                      key={value}
                      variant={selectedOptions[option.name] === value ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handleOptionChange(option.name, value)}
                    >
                      {value}
                    </Button>
                  ))}
                </div>
              </div>
            ))}

            {/* Quantity */}
            <div className="flex items-center gap-4 mb-6">
              <label className="text-sm font-medium text-foreground">Quantity</label>
              <div className="flex items-center border border-border rounded-md">
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-10 w-10 rounded-r-none"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-12 text-center text-foreground">{quantity}</span>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-10 w-10 rounded-l-none"
                  onClick={() => setQuantity((q) => q + 1)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mt-auto">
              <Button
                className="flex-1"
                size="lg"
                disabled={!isInStock}
                onClick={() =>
                  onAddToCart?.(product.id, selectedVariant?.id, quantity)
                }
              >
                {isInStock ? 'Add to Cart' : 'Out of Stock'}
              </Button>
              <Button
                size="icon"
                variant="outline"
                className="h-12 w-12"
                onClick={() => onAddToWishlist?.(product.id)}
              >
                <Heart
                  className={cn('h-5 w-5', isWishlisted && 'fill-current text-red-500')}
                />
              </Button>
              <Button
                size="icon"
                variant="outline"
                className="h-12 w-12"
                onClick={() => {
                  navigator.share?.({ title: product.name, url: `/products/${product.slug}` });
                }}
              >
                <Share2 className="h-5 w-5" />
              </Button>
            </div>

            {/* View Full Details Link */}
            <a
              href={`/products/${product.slug}`}
              className="text-center text-sm text-primary hover:underline mt-4"
              onClick={onClose}
            >
              View Full Details
            </a>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
