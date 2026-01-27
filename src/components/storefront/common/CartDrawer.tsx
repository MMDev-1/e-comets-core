// Premium Cart Drawer - Clean, Minimal Design Following Theme Colors
import { Link } from 'react-router-dom';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { useCart } from '@/hooks/useCart';
import { motion, AnimatePresence } from 'framer-motion';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Truck, X } from 'lucide-react';

interface StoreSettings {
  freeShippingThreshold?: number;
  freeShippingEnabled?: boolean;
  currency?: string;
}

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  storeSlug: string;
  storeSettings?: StoreSettings;
}

export function CartDrawer({ open, onClose, storeSlug, storeSettings }: CartDrawerProps) {
  const { cartItems, removeFromCart, updateQuantity, cartTotal } = useCart();

  const freeShippingEnabled = storeSettings?.freeShippingEnabled ?? false;
  const freeShippingThreshold = storeSettings?.freeShippingThreshold ?? 100;
  const currency = storeSettings?.currency || 'USD';
  const currencySymbol = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : currency === 'LBP' ? 'LBP ' : '$';

  const amountToFreeShipping = Math.max(0, freeShippingThreshold - cartTotal);
  const freeShippingProgress = freeShippingThreshold > 0 
    ? Math.min((cartTotal / freeShippingThreshold) * 100, 100) 
    : 0;
  const hasReachedFreeShipping = cartTotal >= freeShippingThreshold;
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-[400px] flex flex-col p-0 gap-0 bg-background border-l border-border">
        {/* Minimal Header */}
        <SheetHeader className="px-6 py-5 border-b border-border">
          <div className="flex items-center justify-between">
            <SheetTitle className="flex items-center gap-3 text-foreground font-semibold text-base tracking-tight">
              <ShoppingBag className="h-5 w-5 text-foreground" />
              Shopping Bag
              {itemCount > 0 && (
                <span className="text-xs font-medium text-muted-foreground">({itemCount})</span>
              )}
            </SheetTitle>
            <button 
              onClick={onClose}
              className="h-8 w-8 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </SheetHeader>

        {cartItems.length === 0 ? (
          /* Empty State */
          <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-20 h-20 rounded-full bg-accent flex items-center justify-center mb-6"
            >
              <ShoppingBag className="h-8 w-8 text-muted-foreground" />
            </motion.div>
            <h3 className="text-lg font-medium text-foreground mb-2">Your bag is empty</h3>
            <p className="text-sm text-muted-foreground mb-8">
              Start shopping to add items
            </p>
            <Button onClick={onClose} className="px-8">
              Continue Shopping
            </Button>
          </div>
        ) : (
          <>
            {/* Free Shipping Banner */}
            {freeShippingEnabled && freeShippingThreshold > 0 && (
              <div className="px-6 py-3 border-b border-border bg-accent/50">
                {!hasReachedFreeShipping ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Truck className="h-4 w-4 text-primary" />
                      <span className="text-foreground">
                        <span className="font-medium text-primary">{currencySymbol}{amountToFreeShipping.toFixed(0)}</span>
                        <span className="text-muted-foreground"> away from free shipping</span>
                      </span>
                    </div>
                    <div className="h-1.5 bg-border rounded-full overflow-hidden">
                      <motion.div 
                        className="h-full bg-primary rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${freeShippingProgress}%` }}
                        transition={{ duration: 0.4, ease: "easeOut" }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-sm text-primary">
                    <Truck className="h-4 w-4" />
                    <span className="font-medium">Free shipping unlocked!</span>
                  </div>
                )}
              </div>
            )}

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto">
              <AnimatePresence mode="popLayout">
                {cartItems.map((item, index) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0, marginTop: 0, paddingTop: 0, paddingBottom: 0 }}
                    transition={{ delay: index * 0.02 }}
                    className="group"
                  >
                    <div className="px-6 py-4 flex gap-4">
                      {/* Product Image */}
                      <Link 
                        to={`/store/${storeSlug}/product/${item.id}`}
                        onClick={onClose}
                        className="w-[72px] h-[90px] bg-accent rounded-md overflow-hidden flex-shrink-0 relative"
                      >
                        <img
                          src={item.image || '/placeholder.svg'}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </Link>

                      {/* Product Details */}
                      <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                        <div>
                          <Link 
                            to={`/store/${storeSlug}/product/${item.id}`}
                            onClick={onClose}
                            className="block font-medium text-sm text-foreground line-clamp-2 leading-snug hover:text-primary transition-colors"
                          >
                            {item.name}
                          </Link>
                          <p className="text-sm text-muted-foreground mt-1">
                            {currencySymbol}{item.price.toFixed(2)}
                          </p>
                        </div>

                        <div className="flex items-center justify-between mt-2">
                          {/* Quantity Stepper */}
                          <div className="flex items-center h-8 border border-border rounded-md bg-background">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="w-8 h-full flex items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
                              disabled={item.quantity <= 1}
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-8 text-center text-sm font-medium text-foreground">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="w-8 h-full flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          {/* Remove Button */}
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="text-muted-foreground hover:text-destructive transition-colors p-1"
                            aria-label="Remove"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {/* Line Total */}
                      <div className="flex-shrink-0 text-right">
                        <p className="font-semibold text-sm text-foreground">
                          {currencySymbol}{(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                    <div className="mx-6 border-b border-border last:border-0" />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Footer */}
            <div className="border-t border-border bg-background">
              {/* Subtotal */}
              <div className="px-6 py-4">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm text-muted-foreground">Subtotal</span>
                  <span className="text-lg font-semibold text-foreground">{currencySymbol}{cartTotal.toFixed(2)}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Shipping calculated at checkout
                </p>
              </div>

              {/* Actions */}
              <div className="px-6 pb-6 space-y-2">
                <Button asChild className="w-full h-11 font-medium" size="lg">
                  <Link to={`/store/${storeSlug}/checkout`} onClick={onClose}>
                    Checkout
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
                <Button 
                  asChild 
                  variant="ghost" 
                  className="w-full h-10 text-muted-foreground hover:text-foreground" 
                  size="lg"
                >
                  <Link to={`/store/${storeSlug}/cart`} onClick={onClose}>
                    View Bag
                  </Link>
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
