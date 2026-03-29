// Premium Cart Page - Clean, Modern Design
import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { isLaravelAuthEnabled, laravelApiJson } from '@/lib/laravelApi';
import { storefrontGetStore } from '@/lib/laravelStorefront';
import { ThemeProvider, applyTheme, getThemeOrDefault, ThemeId } from '@/themes';
import { ThemeAwareHeader } from '@/components/storefront/headers/ThemeAwareHeader';
import { ThemedFooter } from '@/components/storefront/common/ThemedFooter';
import { CartDrawer } from '@/components/storefront/common/CartDrawer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { CartProvider, useCart } from '@/hooks/useCart';
import { useToast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Loader2, Minus, Plus, ShoppingBag, Tag, Truck, 
  ShieldCheck, ArrowRight, Trash2, Heart, ArrowLeft,
  Package, Sparkles, Check
} from 'lucide-react';

function CartContent() {
  const { storeSlug } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [store, setStore] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [cartOpen, setCartOpen] = useState(false);
  const { cartItems, removeFromCart, updateQuantity, cartTotal } = useCart();

  // Promo code state
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; discount: number; type: 'percentage' | 'fixed' } | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoError, setPromoError] = useState('');

  const themeId = ((store?.settings as any)?.themeId as ThemeId) || 'fashion';

  useEffect(() => {
    if (storeSlug) loadStore();
  }, [storeSlug]);

  useEffect(() => {
    if (store) {
      applyTheme(getThemeOrDefault(themeId));
    }
  }, [store, themeId]);

  async function loadStore() {
    if (isLaravelAuthEnabled()) {
      try {
        const s = await storefrontGetStore(storeSlug!);
        setStore({ id: s.id, name: s.name, slug: s.slug, logo_url: s.logo_url, settings: s.settings ?? {} });
      } catch { /* not found */ }
      setLoading(false);
      return;
    }

    const { data: storeData } = await supabase
      .from('stores')
      .select('id, name, slug, logo_url, settings')
      .eq('slug', storeSlug)
      .single();

    if (storeData) {
      setStore(storeData);
    }
    setLoading(false);
  }

  const handleApplyPromo = async () => {
    if (!promoCode.trim() || !store) return;

    setPromoLoading(true);
    setPromoError('');

    if (isLaravelAuthEnabled()) {
      try {
        const res = await laravelApiJson<{
          valid: boolean;
          error?: string;
          discount_type?: string;
          discount_value?: number;
          minimum_order?: number | null;
        }>(`/api/v1/storefront/stores/${store.id}/discounts/validate`, {
          method: 'POST',
          body: JSON.stringify({ code: promoCode.toUpperCase() }),
        });
        if (res.valid && res.discount_type && res.discount_value != null) {
          if (res.minimum_order && cartTotal < res.minimum_order) {
            setPromoError(`Minimum order of $${res.minimum_order} required`);
          } else {
            setAppliedPromo({
              code: promoCode.toUpperCase(),
              discount: res.discount_value,
              type: res.discount_type as 'percentage' | 'fixed',
            });
            toast({ title: 'Promo applied!', description: `You saved ${res.discount_value}${res.discount_type === 'percentage' ? '%' : '$'}` });
          }
        } else {
          setPromoError(res.error || 'Invalid promo code');
        }
      } catch {
        setPromoError('Invalid promo code');
      }
      setPromoLoading(false);
      return;
    }

    const { data: discount } = await supabase
      .from('discount_codes')
      .select('*')
      .eq('store_id', store.id)
      .eq('code', promoCode.toUpperCase())
      .eq('is_active', true)
      .single();

    if (discount) {
      const now = new Date();
      const startsAt = discount.starts_at ? new Date(discount.starts_at) : null;
      const endsAt = discount.ends_at ? new Date(discount.ends_at) : null;

      if (startsAt && now < startsAt) {
        setPromoError('This code is not yet active');
      } else if (endsAt && now > endsAt) {
        setPromoError('This code has expired');
      } else if (discount.max_uses && discount.used_count >= discount.max_uses) {
        setPromoError('This code has reached its usage limit');
      } else if (discount.minimum_order && cartTotal < discount.minimum_order) {
        setPromoError(`Minimum order of $${discount.minimum_order} required`);
      } else {
        setAppliedPromo({
          code: discount.code,
          discount: discount.discount_value,
          type: discount.discount_type as 'percentage' | 'fixed',
        });
        toast({ title: 'Promo applied!', description: `You saved ${discount.discount_value}${discount.discount_type === 'percentage' ? '%' : '$'}` });
      }
    } else {
      setPromoError('Invalid promo code');
    }
    
    setPromoLoading(false);
  };

  const removePromo = () => {
    setAppliedPromo(null);
    setPromoCode('');
    setPromoError('');
  };

  // Calculate totals
  const discountAmount = appliedPromo 
    ? appliedPromo.type === 'percentage' 
      ? cartTotal * (appliedPromo.discount / 100)
      : appliedPromo.discount
    : 0;
  const subtotal = cartTotal;
  
  // Get free shipping settings from store
  const storeSettings = store?.settings as any;
  const freeShippingEnabled = storeSettings?.freeShippingEnabled ?? false;
  const freeShippingThreshold = storeSettings?.freeShippingThreshold ?? 100;
  
  const shipping = freeShippingEnabled && subtotal >= freeShippingThreshold ? 0 : (storeSettings?.defaultShippingCost ?? 9.99);
  const total = subtotal - discountAmount + shipping;
  const freeShippingProgress = freeShippingThreshold > 0 ? Math.min((subtotal / freeShippingThreshold) * 100, 100) : 0;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!store) {
    return <div className="min-h-screen flex items-center justify-center">Store not found</div>;
  }

  return (
    <ThemeProvider initialThemeId={themeId}>
      <div id="storefront-root" className="min-h-screen bg-background">
        <ThemeAwareHeader
          storeName={store.name}
          logoUrl={store.logo_url}
          storeSlug={store.slug}
          themeId={themeId}
          cartCount={cartItems.length}
          storeId={store.id}
          onCartClick={() => setCartOpen(true)}
          onWishlistClick={() => {}}
        />

        <main className="py-8 md:py-12">
          <div className="container mx-auto px-4 max-w-6xl">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div>
                <Link 
                  to={`/store/${storeSlug}/products`}
                  className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Continue Shopping
                </Link>
                <h1 className="text-2xl md:text-3xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                  Your Bag ({cartItems.length})
                </h1>
              </div>
            </div>

            {cartItems.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-20"
              >
                <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-muted/50 flex items-center justify-center">
                  <ShoppingBag className="h-12 w-12 text-muted-foreground/50" />
                </div>
                <h2 className="text-2xl font-semibold mb-3">Your bag is empty</h2>
                <p className="text-muted-foreground mb-8 max-w-sm mx-auto">
                  Looks like you haven't added anything yet. Discover our collection and find something you love.
                </p>
                <Button size="lg" asChild className="gap-2">
                  <Link to={`/store/${storeSlug}/products`}>
                    <Sparkles className="h-4 w-4" />
                    Explore Products
                  </Link>
                </Button>
              </motion.div>
            ) : (
              <div className="grid lg:grid-cols-5 gap-8 lg:gap-12">
                {/* Cart Items - Takes 3 columns */}
                <div className="lg:col-span-3 space-y-6">
                  {/* Free Shipping Progress - Only show if enabled by merchant */}
                  {freeShippingEnabled && subtotal < freeShippingThreshold && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-primary/5 border border-primary/20 rounded-xl p-4"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <Truck className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">
                            Add <span className="text-primary font-semibold">${(freeShippingThreshold - subtotal).toFixed(2)}</span> more for FREE shipping
                          </p>
                        </div>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full bg-primary rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${freeShippingProgress}%` }}
                          transition={{ duration: 0.5, ease: "easeOut" }}
                        />
                      </div>
                    </motion.div>
                  )}

                  {freeShippingEnabled && subtotal >= freeShippingThreshold && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-primary/5 border border-primary/30 rounded-xl p-4 flex items-center gap-3"
                    >
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Check className="h-5 w-5 text-primary" />
                      </div>
                      <p className="text-sm font-medium text-primary">
                        You've unlocked FREE shipping! 🎉
                      </p>
                    </motion.div>
                  )}

                  {/* Items */}
                  <div className="space-y-4">
                    <AnimatePresence mode="popLayout">
                      {cartItems.map((item, index) => (
                        <motion.div
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: -100 }}
                          transition={{ delay: index * 0.05 }}
                          className="bg-card border rounded-xl p-4 md:p-5"
                        >
                          <div className="flex gap-4">
                            {/* Product Image */}
                            <Link 
                              to={`/store/${storeSlug}/product/${item.id}`}
                              className="w-24 h-28 md:w-28 md:h-32 bg-muted rounded-lg overflow-hidden flex-shrink-0 group"
                            >
                              <img
                                src={item.image || '/placeholder.svg'}
                                alt={item.name}
                                className="w-full h-full object-cover transition-transform group-hover:scale-105"
                              />
                            </Link>

                            {/* Product Details */}
                            <div className="flex-1 min-w-0 flex flex-col">
                              <div className="flex justify-between items-start gap-2">
                                <div className="flex-1 min-w-0">
                                  <Link 
                                    to={`/store/${storeSlug}/product/${item.id}`}
                                    className="font-medium hover:text-primary transition-colors line-clamp-2"
                                  >
                                    {item.name}
                                  </Link>
                                </div>
                                <p className="text-lg font-semibold whitespace-nowrap">
                                  ${(item.price * item.quantity).toFixed(2)}
                                </p>
                              </div>

                              {item.quantity > 1 && (
                                <p className="text-sm text-muted-foreground mt-1">
                                  ${item.price.toFixed(2)} each
                                </p>
                              )}

                              <div className="flex items-center justify-between mt-auto pt-4">
                                {/* Quantity Control */}
                                <div className="flex items-center gap-1 bg-muted/50 rounded-lg p-1">
                                  <button
                                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                    className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-background transition-colors disabled:opacity-50"
                                    disabled={item.quantity <= 1}
                                  >
                                    <Minus className="h-4 w-4" />
                                  </button>
                                  <span className="w-10 text-center font-medium text-sm">{item.quantity}</span>
                                  <button
                                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                    className="h-8 w-8 flex items-center justify-center rounded-md hover:bg-background transition-colors"
                                  >
                                    <Plus className="h-4 w-4" />
                                  </button>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-2">
                                  <button
                                    className="p-2 text-muted-foreground hover:text-foreground transition-colors"
                                    aria-label="Save for later"
                                  >
                                    <Heart className="h-5 w-5" />
                                  </button>
                                  <button
                                    onClick={() => removeFromCart(item.id)}
                                    className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                                    aria-label="Remove item"
                                  >
                                    <Trash2 className="h-5 w-5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Order Summary - Takes 2 columns */}
                <div className="lg:col-span-2">
                  <div className="bg-card border rounded-xl p-6 sticky top-24">
                    <h2 className="font-semibold text-lg mb-6">Order Summary</h2>
                    
                    {/* Promo Code */}
                    <div className="mb-6">
                      {appliedPromo ? (
                        <div className="flex items-center justify-between bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-lg p-3">
                          <div className="flex items-center gap-2">
                            <Tag className="h-4 w-4 text-green-600" />
                            <span className="font-medium text-sm text-green-700 dark:text-green-300">{appliedPromo.code}</span>
                            <Badge variant="secondary" className="text-xs bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300">
                              -{appliedPromo.type === 'percentage' ? `${appliedPromo.discount}%` : `$${appliedPromo.discount}`}
                            </Badge>
                          </div>
                          <button 
                            onClick={removePromo}
                            className="text-sm text-muted-foreground hover:text-foreground"
                          >
                            Remove
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex gap-2">
                            <Input
                              placeholder="Promo code"
                              value={promoCode}
                              onChange={(e) => {
                                setPromoCode(e.target.value.toUpperCase());
                                setPromoError('');
                              }}
                              className="uppercase text-sm"
                            />
                            <Button 
                              variant="outline" 
                              onClick={handleApplyPromo}
                              disabled={promoLoading || !promoCode.trim()}
                              className="shrink-0"
                            >
                              {promoLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Apply'}
                            </Button>
                          </div>
                          {promoError && (
                            <p className="text-sm text-destructive">{promoError}</p>
                          )}
                        </div>
                      )}
                    </div>

                    <Separator className="mb-6" />
                    
                    {/* Totals */}
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span>${subtotal.toFixed(2)}</span>
                      </div>
                      
                      {appliedPromo && (
                        <div className="flex justify-between text-green-600">
                          <span>Discount</span>
                          <span>-${discountAmount.toFixed(2)}</span>
                        </div>
                      )}
                      
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Shipping</span>
                        <span className={shipping === 0 ? 'text-green-600 font-medium' : ''}>
                          {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
                        </span>
                      </div>
                    </div>
                    
                    <Separator className="my-6" />
                    
                    <div className="flex justify-between items-baseline mb-6">
                      <span className="font-semibold">Total</span>
                      <div className="text-right">
                        <span className="text-2xl font-bold">${total.toFixed(2)}</span>
                        <p className="text-xs text-muted-foreground">Tax calculated at checkout</p>
                      </div>
                    </div>

                    <Button
                      className="w-full h-12 text-base gap-2"
                      size="lg"
                      onClick={() => navigate(`/store/${storeSlug}/checkout`, {
                        state: { 
                          promoCode: appliedPromo?.code,
                          discountAmount,
                        }
                      })}
                    >
                      Checkout
                      <ArrowRight className="h-5 w-5" />
                    </Button>
                    
                    {/* Trust Indicators */}
                    <div className="mt-6 pt-6 border-t space-y-3">
                      <div className="flex items-center gap-3 text-sm text-muted-foreground">
                        <ShieldCheck className="h-5 w-5 text-primary shrink-0" />
                        <span>Secure checkout with SSL encryption</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-muted-foreground">
                        <Package className="h-5 w-5 text-primary shrink-0" />
                        <span>Free returns within 30 days</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-muted-foreground">
                        <Truck className="h-5 w-5 text-primary shrink-0" />
                        <span>Free shipping on orders over $100</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>

        <ThemedFooter storeName={store.name} storeSlug={store.slug} themeId={themeId} />
        <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} storeSlug={storeSlug!} />
      </div>
    </ThemeProvider>
  );
}

export default function Cart() {
  const { storeSlug } = useParams();
  
  return (
    <CartProvider storeSlug={storeSlug}>
      <CartContent />
    </CartProvider>
  );
}
