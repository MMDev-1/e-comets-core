import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Heart, Eye, Plus, X, Minus, ShoppingBag, Check, ArrowRight } from 'lucide-react';
import { ThemeConfig } from '@/lib/themes';
import { AppliedPrice } from '@/lib/priceRules';
import { toast } from 'sonner';

interface ProductLabel {
  id: string;
  name: string;
  color: string;
  background_color: string;
  label_type: 'color' | 'image';
  image_url: string | null;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  short_description: string | null;
  price: number;
  compare_at_price: number | null;
  images: string[];
  is_featured?: boolean;
  category_id?: string | null;
  appliedPrice?: AppliedPrice;
  labels?: ProductLabel[];
}

interface ProductCardProps {
  product: Product;
  storeSlug: string;
  storeId?: string;
  onAddToCart: (product: { id: string; name: string; price: number; image: string }) => void;
  theme: ThemeConfig;
  featured?: boolean;
}

export function ProductCard({ product, storeSlug, onAddToCart, theme }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  
  const appliedPrice = product.appliedPrice;
  const displayPrice = appliedPrice?.discountedPrice ?? product.price;
  const originalPrice = appliedPrice?.originalPrice ?? product.compare_at_price ?? product.price;
  const hasDiscount = appliedPrice?.hasDiscount ?? (product.compare_at_price ? product.compare_at_price > product.price : false);

  const handleAddToCart = (e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();
    for (let i = 0; i < quantity; i++) {
      onAddToCart({ id: product.id, name: product.name, price: displayPrice, image: product.images[0] || '' });
    }
    setAddedToCart(true);
    toast.success('Added to bag');
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setQuickViewOpen(true);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWishlisted(!isWishlisted);
    toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist');
  };

  // Get aspect ratio class based on theme
  const getAspectRatio = () => {
    switch (theme.imageRatio) {
      case '1:1': return 'aspect-square';
      case '3:4': return 'aspect-[3/4]';
      case '4:5': return 'aspect-[4/5]';
      case '16:9': return 'aspect-video';
      default: return 'aspect-[3/4]';
    }
  };

  return (
    <>
      {/* Clean Minimal Product Card */}
      <div
        className="group"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <Link to={`/store/${storeSlug}/product/${product.slug}`} className="block">
          {/* Image Container */}
          <div className={`relative ${getAspectRatio()} bg-muted overflow-hidden`}>
            {/* Main Image */}
            {product.images[0] ? (
              <>
                <img 
                  src={product.images[0]} 
                  alt={product.name} 
                  className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
                    isHovered && product.images[1] ? 'opacity-0' : 'opacity-100'
                  } ${theme.hoverEffect === 'zoom' ? (isHovered ? 'scale-105' : 'scale-100') : ''}`}
                  loading="lazy"
                />
                {/* Secondary Image on Hover */}
                {product.images[1] && (
                  <img 
                    src={product.images[1]} 
                    alt={product.name} 
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                      isHovered ? 'opacity-100' : 'opacity-0'
                    }`}
                    loading="lazy"
                  />
                )}
              </>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <ShoppingBag className="h-12 w-12 text-muted-foreground/20" />
              </div>
            )}

            {/* Hover Actions */}
            <div className={`absolute inset-0 transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
              {/* Top Right Actions */}
              <div className="absolute top-3 right-3 flex flex-col gap-2">
                <button 
                  onClick={handleWishlist}
                  className="h-9 w-9 rounded-full bg-background/90 backdrop-blur-sm flex items-center justify-center shadow-sm hover:bg-background transition-all hover:scale-105"
                >
                  <Heart className={`h-4 w-4 transition-colors ${isWishlisted ? 'fill-foreground text-foreground' : 'text-foreground/70'}`} />
                </button>
                <button 
                  onClick={handleQuickView}
                  className="h-9 w-9 rounded-full bg-background/90 backdrop-blur-sm flex items-center justify-center shadow-sm hover:bg-background transition-all hover:scale-105"
                >
                  <Eye className="h-4 w-4 text-foreground/70" />
                </button>
              </div>

              {/* Bottom Add to Cart */}
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <button 
                  onClick={handleAddToCart}
                  className="w-full h-11 bg-foreground text-background text-xs font-medium uppercase tracking-[0.1em] flex items-center justify-center gap-2 hover:bg-foreground/90 transition-colors"
                >
                  {addedToCart ? (
                    <>
                      <Check className="h-4 w-4" />
                      Added to Bag
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      Add to Bag
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Badges - Sale and Labels */}
            <div className="absolute top-3 left-3 flex flex-col gap-1.5">
              {hasDiscount && (
                <div className="px-2 py-1 bg-foreground text-background text-[10px] font-medium uppercase tracking-wider">
                  Sale
                </div>
              )}
              {product.labels?.map(label => (
                label.label_type === 'image' && label.image_url ? (
                  <img 
                    key={label.id} 
                    src={label.image_url} 
                    alt={label.name} 
                    className="h-5 object-contain"
                  />
                ) : (
                  <span
                    key={label.id}
                    className="px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider rounded-sm"
                    style={{ 
                      color: label.color, 
                      backgroundColor: label.background_color 
                    }}
                  >
                    {label.name}
                  </span>
                )
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="pt-4 space-y-1">
            <h3 className="text-sm font-medium text-foreground line-clamp-1 group-hover:underline underline-offset-4 decoration-1">
              {product.name}
            </h3>
            <div className="flex items-center gap-2">
              <span className="text-sm text-foreground">
                ${displayPrice.toFixed(2)}
              </span>
              {hasDiscount && originalPrice > displayPrice && (
                <span className="text-sm text-muted-foreground line-through">
                  ${originalPrice.toFixed(2)}
                </span>
              )}
            </div>
          </div>
        </Link>
      </div>

      {/* Quick View Modal */}
      <Dialog open={quickViewOpen} onOpenChange={setQuickViewOpen}>
        <DialogContent className="max-w-4xl p-0 overflow-hidden border-0 rounded-none">
          <button 
            onClick={() => setQuickViewOpen(false)}
            className="absolute right-4 top-4 z-50 h-10 w-10 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center hover:bg-background transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
          
          <div className="grid md:grid-cols-2">
            {/* Image */}
            <div className="aspect-square bg-muted">
              {product.images[0] ? (
                <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" />
              ) : (
                <div className="h-full w-full flex items-center justify-center">
                  <ShoppingBag className="h-16 w-16 text-muted-foreground/20" />
                </div>
              )}
            </div>
            
            {/* Details */}
            <div className="p-8 md:p-10 flex flex-col bg-background">
              <div className="flex-1">
                {hasDiscount && (
                  <span className="inline-block px-2 py-1 bg-foreground text-background text-[10px] font-medium uppercase tracking-wider mb-4">
                    Sale
                  </span>
                )}
                
                <h2 
                  className="text-2xl md:text-3xl font-light mb-4"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {product.name}
                </h2>
                
                <div className="flex items-baseline gap-3 mb-6">
                  <span className="text-xl font-medium">
                    ${displayPrice.toFixed(2)}
                  </span>
                  {hasDiscount && originalPrice > displayPrice && (
                    <span className="text-base text-muted-foreground line-through">
                      ${originalPrice.toFixed(2)}
                    </span>
                  )}
                </div>
                
                {product.short_description && (
                  <p className="text-muted-foreground text-sm leading-relaxed mb-8">
                    {product.short_description}
                  </p>
                )}
                
                {/* Quantity */}
                <div className="flex items-center gap-4 mb-8">
                  <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Quantity</span>
                  <div className="flex items-center border border-border">
                    <button 
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="h-10 w-10 flex items-center justify-center hover:bg-muted transition-colors"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-12 text-center text-sm font-medium">{quantity}</span>
                    <button 
                      onClick={() => setQuantity(quantity + 1)}
                      className="h-10 w-10 flex items-center justify-center hover:bg-muted transition-colors"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
              
              {/* Actions */}
              <div className="space-y-3">
                <Button 
                  className="w-full h-12 rounded-none text-xs uppercase tracking-[0.15em]"
                  onClick={() => { handleAddToCart(); setQuickViewOpen(false); }}
                >
                  Add to Bag — ${(displayPrice * quantity).toFixed(2)}
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full h-12 rounded-none border-foreground hover:bg-foreground hover:text-background text-xs uppercase tracking-[0.15em] transition-colors"
                  asChild
                >
                  <Link to={`/store/${storeSlug}/product/${product.slug}`}>
                    View Full Details
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
