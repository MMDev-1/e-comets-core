import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Package, Minus, Plus, Heart, Check, X } from 'lucide-react';
import { toast } from 'sonner';

interface QuickViewProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  compare_at_price?: number | null;
  images: string[];
  short_description?: string | null;
}

interface ProductQuickViewModalProps {
  product: QuickViewProduct | null;
  storeSlug: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddToCart: (product: { id: string; name: string; price: number; image: string }, quantity: number) => void;
}

export function ProductQuickViewModal({
  product,
  storeSlug,
  open,
  onOpenChange,
  onAddToCart,
}: ProductQuickViewModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [addedToCart, setAddedToCart] = useState(false);

  if (!product) return null;

  const discount = product.compare_at_price 
    ? Math.round((1 - product.price / product.compare_at_price) * 100) 
    : 0;

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      onAddToCart({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.images[0] || '',
      }, 1);
    }
    setAddedToCart(true);
    toast.success('Added to bag');
    setTimeout(() => {
      setAddedToCart(false);
    }, 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl p-0 gap-0 bg-white border-none overflow-hidden">
        <button
          onClick={() => onOpenChange(false)}
          className="absolute right-4 top-4 z-10 h-10 w-10 flex items-center justify-center bg-white/90 hover:bg-white transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid md:grid-cols-2 gap-0">
          {/* Image Gallery */}
          <div className="relative aspect-[3/4] bg-muted/20">
            {product.images.length > 0 ? (
              <>
                <img
                  src={product.images[currentImageIndex]}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
                {product.images.length > 1 && (
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                    {product.images.slice(0, 4).map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentImageIndex(idx)}
                        className={`h-2 w-2 rounded-full transition-colors ${
                          idx === currentImageIndex ? 'bg-foreground' : 'bg-foreground/30'
                        }`}
                      />
                    ))}
                  </div>
                )}
                {discount > 0 && (
                  <span className="absolute top-4 left-4 text-xs font-medium text-destructive uppercase tracking-wider">
                    Sale
                  </span>
                )}
              </>
            ) : (
              <div className="h-full w-full flex items-center justify-center">
                <Package className="h-20 w-20 text-muted-foreground/20" strokeWidth={1} />
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="p-8 flex flex-col" style={{ fontFamily: 'var(--font-body)' }}>
            <div className="flex-1 space-y-6">
              <div>
                <h2 
                  className="text-2xl font-light text-foreground tracking-[-0.02em]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {product.name}
                </h2>
                
                <div className="flex items-baseline gap-3 mt-3">
                  <span className="text-lg font-medium text-foreground">
                    ${product.price.toFixed(2)}
                  </span>
                  {product.compare_at_price && (
                    <>
                      <span className="text-sm text-muted-foreground line-through">
                        ${product.compare_at_price.toFixed(2)}
                      </span>
                      <span className="text-xs font-medium text-destructive uppercase tracking-wider">
                        Save {discount}%
                      </span>
                    </>
                  )}
                </div>
              </div>

              {product.short_description && (
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {product.short_description}
                </p>
              )}

              {/* Quantity */}
              <div className="flex items-center gap-4">
                <label className="text-xs font-medium uppercase tracking-[0.15em] text-foreground">
                  Qty
                </label>
                <div className="flex items-center border border-border">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="h-10 w-10 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-medium">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="h-10 w-10 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3 mt-8">
              <Button 
                onClick={handleAddToCart}
                className="w-full h-12 bg-foreground text-background hover:bg-foreground/90 text-xs font-medium uppercase tracking-[0.15em] rounded-none"
              >
                {addedToCart ? (
                  <><Check className="h-4 w-4 mr-2" />Added to Bag</>
                ) : (
                  'Add to Bag'
                )}
              </Button>
              
              <Link 
                to={`/store/${storeSlug}/product/${product.slug}`}
                onClick={() => onOpenChange(false)}
                className="block w-full h-12 border border-border text-foreground text-xs font-medium uppercase tracking-[0.15em] flex items-center justify-center hover:border-foreground transition-colors"
              >
                View Full Details
              </Link>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
