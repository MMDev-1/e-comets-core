import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Minus, Plus, Check, ShoppingBag } from 'lucide-react';

interface StickyAddToCartProps {
  productName: string;
  price: number;
  comparePrice?: number | null;
  quantity: number;
  onQuantityChange: (qty: number) => void;
  onAddToCart: () => void;
  isOutOfStock: boolean;
  addedToCart: boolean;
  productImage?: string;
  selectedVariant?: string;
}

export function StickyAddToCart({
  productName,
  price,
  comparePrice,
  quantity,
  onQuantityChange,
  onAddToCart,
  isOutOfStock,
  addedToCart,
  productImage,
  selectedVariant,
}: StickyAddToCartProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Show sticky bar after scrolling 500px
      setIsVisible(window.scrollY > 500);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!isVisible) return null;

  return (
    <div 
      className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-border/30 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] animate-fade-in"
      style={{ fontFamily: 'var(--font-body)' }}
    >
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          {/* Product Info */}
          <div className="flex items-center gap-4 min-w-0 flex-1">
            {productImage && (
              <div className="hidden sm:block h-14 w-14 bg-muted/20 flex-shrink-0">
                <img 
                  src={productImage} 
                  alt={productName} 
                  className="h-full w-full object-cover"
                />
              </div>
            )}
            <div className="min-w-0">
              <h3 className="text-sm font-medium text-foreground truncate">
                {productName}
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-foreground">${price.toFixed(2)}</span>
                {comparePrice && (
                  <span className="text-xs text-muted-foreground line-through">
                    ${comparePrice.toFixed(2)}
                  </span>
                )}
                {selectedVariant && (
                  <span className="text-xs text-muted-foreground">• {selectedVariant}</span>
                )}
              </div>
            </div>
          </div>

          {/* Quantity & Add to Cart */}
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center border border-border">
              <button
                onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
                className="h-10 w-10 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-8 text-center text-sm font-medium">{quantity}</span>
              <button
                onClick={() => onQuantityChange(quantity + 1)}
                className="h-10 w-10 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <Button 
              onClick={onAddToCart} 
              disabled={isOutOfStock}
              className="h-12 px-6 sm:px-8 bg-foreground text-background hover:bg-foreground/90 text-xs font-medium uppercase tracking-[0.1em] rounded-none"
            >
              {addedToCart ? (
                <><Check className="h-4 w-4 mr-2" />Added</>
              ) : isOutOfStock ? (
                'Out of Stock'
              ) : (
                <><ShoppingBag className="h-4 w-4 mr-2 sm:hidden" /><span className="hidden sm:inline">Add to Bag</span><span className="sm:hidden">Add</span></>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
