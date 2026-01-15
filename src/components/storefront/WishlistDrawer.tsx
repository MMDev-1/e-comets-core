import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Heart, ShoppingBag, Package, Trash2, Loader2 } from 'lucide-react';
import { useWishlist } from '@/hooks/useWishlist';
import { supabase } from '@/integrations/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  compare_at_price: number | null;
  images: string[];
}

interface WishlistDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  storeSlug: string;
  storeId: string;
  onAddToCart: (product: { id: string; name: string; price: number; image?: string }) => void;
}

export function WishlistDrawer({ open, onOpenChange, storeSlug, storeId, onAddToCart }: WishlistDrawerProps) {
  const { wishlistItems, removeFromWishlist } = useWishlist();
  const [products, setProducts] = useState<Record<string, Product>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && wishlistItems.length > 0) {
      fetchProducts();
    }
  }, [open, wishlistItems]);

  async function fetchProducts() {
    const productIds = wishlistItems.map(item => item.product_id);
    if (productIds.length === 0) return;
    
    setLoading(true);
    const { data } = await supabase
      .from('products')
      .select('id, name, slug, price, compare_at_price, images')
      .in('id', productIds);
    
    if (data) {
      const productMap: Record<string, Product> = {};
      data.forEach(p => { productMap[p.id] = p as Product; });
      setProducts(productMap);
    }
    setLoading(false);
  }

  const handleAddToCart = (productId: string) => {
    const product = products[productId];
    if (product) {
      onAddToCart({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.images?.[0],
      });
      removeFromWishlist(productId);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent 
        side="right" 
        className="w-full sm:max-w-md p-0 flex flex-col bg-background"
      >
        <SheetHeader className="px-6 py-5 border-b">
          <SheetTitle className="text-sm font-medium uppercase tracking-[0.15em] flex items-center gap-2">
            <Heart className="h-4 w-4" />
            Wishlist ({wishlistItems.length})
          </SheetTitle>
        </SheetHeader>

        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : wishlistItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <Heart className="h-16 w-16 text-muted-foreground/20 mb-4" strokeWidth={1} />
            <p className="text-sm text-muted-foreground mb-2">Your wishlist is empty</p>
            <p className="text-xs text-muted-foreground mb-6">
              Save items you love by clicking the heart icon
            </p>
            <Button 
              onClick={() => onOpenChange(false)}
              variant="outline"
              className="h-11 px-6 text-xs uppercase tracking-[0.1em]"
            >
              Continue Shopping
            </Button>
          </div>
        ) : (
          <>
            <ScrollArea className="flex-1 px-6">
              <div className="py-6 space-y-4">
                <AnimatePresence>
                  {wishlistItems.map((item) => {
                    const product = products[item.product_id];
                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 100 }}
                        className="flex gap-4 p-3 bg-muted/20 rounded-lg"
                      >
                        {/* Image */}
                        <Link 
                          to={`/store/${storeSlug}/product/${product?.slug || item.product_id}`}
                          onClick={() => onOpenChange(false)}
                          className="h-20 w-16 bg-muted flex-shrink-0 rounded overflow-hidden"
                        >
                          {product?.images?.[0] ? (
                            <img 
                              src={product.images[0]} 
                              alt={product.name} 
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center">
                              <Package className="h-6 w-6 text-muted-foreground/30" />
                            </div>
                          )}
                        </Link>

                        {/* Details */}
                        <div className="flex-1 min-w-0">
                          <Link 
                            to={`/store/${storeSlug}/product/${product?.slug || item.product_id}`}
                            onClick={() => onOpenChange(false)}
                            className="text-sm font-medium hover:underline line-clamp-2"
                          >
                            {product?.name || 'Product'}
                          </Link>
                          
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-sm font-semibold">
                              ${(product?.price || 0).toFixed(2)}
                            </span>
                            {product?.compare_at_price && product.compare_at_price > (product.price || 0) && (
                              <span className="text-xs text-muted-foreground line-through">
                                ${product.compare_at_price.toFixed(2)}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2 mt-3">
                            <Button
                              size="sm"
                              onClick={() => handleAddToCart(item.product_id)}
                              className="h-8 text-xs flex-1"
                            >
                              <ShoppingBag className="h-3 w-3 mr-1" />
                              Add to Cart
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => removeFromWishlist(item.product_id)}
                              className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </ScrollArea>

            {/* Footer */}
            <div className="border-t p-6">
              <Button 
                onClick={() => onOpenChange(false)}
                variant="outline"
                className="w-full h-11 text-xs uppercase tracking-[0.1em]"
              >
                Continue Shopping
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
