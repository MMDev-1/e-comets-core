// Common Wishlist Drawer
import { Link } from 'react-router-dom';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '@/hooks/useCart';

interface WishlistDrawerProps {
  open: boolean;
  onClose: () => void;
  storeSlug: string;
}

// Temporary local wishlist state - will be replaced with proper hook
export function WishlistDrawer({ open, onClose, storeSlug }: WishlistDrawerProps) {
  const wishlistItems: any[] = []; // TODO: Connect to wishlist hook
  const { addToCart } = useCart();

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-md flex flex-col">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5" />
            Wishlist ({wishlistItems.length})
          </SheetTitle>
        </SheetHeader>

        {wishlistItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center">
            <Heart className="h-16 w-16 text-muted-foreground mb-4" />
            <p className="text-lg font-medium mb-2">Your wishlist is empty</p>
            <p className="text-sm text-muted-foreground mb-6">
              Save items you love for later
            </p>
            <Button onClick={onClose}>Continue Shopping</Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto py-4 space-y-4">
              {wishlistItems.map((item) => (
                <div key={item.id} className="flex gap-4">
                  <div className="w-20 h-24 bg-muted overflow-hidden flex-shrink-0">
                    <img
                      src={item.image || '/placeholder.svg'}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm line-clamp-2">{item.name}</h4>
                    <p className="text-sm font-semibold mt-1">${item.price.toFixed(2)}</p>
                    <div className="flex gap-2 mt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 text-xs h-8"
                        onClick={() => {
                          addToCart({
                            id: item.productId,
                            name: item.name,
                            price: item.price,
                            image: item.image,
                          });
                        }}
                      >
                        <ShoppingBag className="h-3 w-3 mr-1" />
                        Add to Bag
                      </Button>
                      <Button size="sm" variant="ghost" className="h-8 px-2 text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t pt-4">
              <Button asChild variant="outline" className="w-full rounded-none" size="lg">
                <Link to={`/store/${storeSlug}/wishlist`} onClick={onClose}>
                  View All Saved Items
                </Link>
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
