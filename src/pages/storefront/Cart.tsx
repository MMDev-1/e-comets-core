// Enhanced Cart Page with Promo Codes, Shipping Estimates, Improved UX
import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { ThemeProvider, applyTheme, getThemeOrDefault } from '@/themes';
import { Category } from '@/themes/types';
import { ThemedHeader } from '@/components/storefront/common/ThemedHeader';
import { ThemedFooter } from '@/components/storefront/common/ThemedFooter';
import { CartDrawer } from '@/components/storefront/common/CartDrawer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useCart } from '@/hooks/useCart';
import { useToast } from '@/hooks/use-toast';
import { 
  Loader2, Minus, Plus, Trash2, ShoppingBag, Tag, Truck, 
  Gift, ShieldCheck, ChevronRight, Clock, Package, X
} from 'lucide-react';

interface ShippingOption {
  id: string;
  name: string;
  description: string;
  price: number;
  estimatedDays: string;
}

const SHIPPING_OPTIONS: ShippingOption[] = [
  { id: 'standard', name: 'Standard Shipping', description: 'Delivered in 5-7 business days', price: 0, estimatedDays: '5-7 days' },
  { id: 'express', name: 'Express Shipping', description: 'Delivered in 2-3 business days', price: 9.99, estimatedDays: '2-3 days' },
  { id: 'overnight', name: 'Overnight Shipping', description: 'Next business day delivery', price: 24.99, estimatedDays: '1 day' },
];

export default function Cart() {
  const { storeSlug } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [store, setStore] = useState<any>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [cartOpen, setCartOpen] = useState(false);
  const { cartItems, removeFromCart, updateQuantity, cartTotal, clearCart } = useCart();

  // Promo code state
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; discount: number; type: 'percentage' | 'fixed' } | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);

  // Shipping state
  const [selectedShipping, setSelectedShipping] = useState<string>('standard');

  const themeId = (store?.settings as any)?.themeId || 'fashion';

  useEffect(() => {
    if (storeSlug) loadStore();
  }, [storeSlug]);

  useEffect(() => {
    if (store) {
      applyTheme(getThemeOrDefault(themeId));
    }
  }, [store, themeId]);

  async function loadStore() {
    const { data: storeData } = await supabase
      .from('stores')
      .select('id, name, slug, logo_url, settings')
      .eq('slug', storeSlug)
      .single();

    if (storeData) {
      setStore(storeData);

      const { data: categoriesData } = await supabase
        .from('categories')
        .select('id, name, slug, image_url')
        .eq('store_id', storeData.id)
        .eq('is_active', true);

      if (categoriesData) {
        setCategories(categoriesData.map(c => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          image: c.image_url || undefined,
        })));
      }
    }
    setLoading(false);
  }

  const handleApplyPromo = async () => {
    if (!promoCode.trim() || !store) return;
    
    setPromoLoading(true);
    
    // Check discount codes table
    const { data: discount } = await supabase
      .from('discount_codes')
      .select('*')
      .eq('store_id', store.id)
      .eq('code', promoCode.toUpperCase())
      .eq('is_active', true)
      .single();

    if (discount) {
      // Check if code is valid (within date range, not maxed out)
      const now = new Date();
      const startsAt = discount.starts_at ? new Date(discount.starts_at) : null;
      const endsAt = discount.ends_at ? new Date(discount.ends_at) : null;
      
      if (startsAt && now < startsAt) {
        toast({ title: 'Promo code not yet active', variant: 'destructive' });
      } else if (endsAt && now > endsAt) {
        toast({ title: 'Promo code has expired', variant: 'destructive' });
      } else if (discount.max_uses && discount.used_count >= discount.max_uses) {
        toast({ title: 'Promo code has reached maximum uses', variant: 'destructive' });
      } else if (discount.minimum_order && cartTotal < discount.minimum_order) {
        toast({ title: `Minimum order of $${discount.minimum_order} required`, variant: 'destructive' });
      } else {
        setAppliedPromo({
          code: discount.code,
          discount: discount.discount_value,
          type: discount.discount_type as 'percentage' | 'fixed',
        });
        toast({ title: 'Promo code applied!', description: `${discount.discount_value}${discount.discount_type === 'percentage' ? '%' : '$'} off` });
      }
    } else {
      toast({ title: 'Invalid promo code', variant: 'destructive' });
    }
    
    setPromoLoading(false);
  };

  const removePromo = () => {
    setAppliedPromo(null);
    setPromoCode('');
  };

  // Calculate totals
  const shippingCost = SHIPPING_OPTIONS.find(s => s.id === selectedShipping)?.price || 0;
  const discountAmount = appliedPromo 
    ? appliedPromo.type === 'percentage' 
      ? cartTotal * (appliedPromo.discount / 100)
      : appliedPromo.discount
    : 0;
  const subtotal = cartTotal;
  const total = subtotal - discountAmount + shippingCost;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!store) {
    return <div className="min-h-screen flex items-center justify-center">Store not found</div>;
  }

  return (
    <ThemeProvider>
      <div id="storefront-root" className="min-h-screen bg-background">
        <ThemedHeader
          storeName={store.name}
          logoUrl={store.logo_url}
          storeSlug={store.slug}
          themeId={themeId}
          cartCount={cartItems.length}
          categories={categories}
          onCartClick={() => setCartOpen(true)}
          onWishlistClick={() => {}}
        />

        <main className="container mx-auto px-4 py-8">
          {/* Breadcrumb */}
          <nav className="text-sm text-muted-foreground mb-6">
            <Link to={`/store/${storeSlug}`} className="hover:text-foreground">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-foreground">Shopping Bag</span>
          </nav>

          <h1 className="text-3xl font-bold mb-8" style={{ fontFamily: 'var(--font-display)' }}>
            Shopping Bag
          </h1>

          {cartItems.length === 0 ? (
            <div className="text-center py-16">
              <ShoppingBag className="h-20 w-20 text-muted-foreground mx-auto mb-6" />
              <h2 className="text-2xl font-semibold mb-2">Your bag is empty</h2>
              <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                Looks like you haven't added anything to your bag yet. Start shopping to discover amazing products!
              </p>
              <Button size="lg" asChild>
                <Link to={`/store/${storeSlug}/products`}>
                  Start Shopping
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          ) : (
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Cart Items */}
              <div className="lg:col-span-2 space-y-4">
                {/* Free Shipping Banner */}
                {cartTotal < 100 && (
                  <Card className="bg-accent/50 border-accent">
                    <CardContent className="py-3 px-4 flex items-center gap-3">
                      <Truck className="h-5 w-5 text-primary" />
                      <p className="text-sm">
                        Add <span className="font-semibold">${(100 - cartTotal).toFixed(2)}</span> more to get <span className="font-semibold">FREE shipping!</span>
                      </p>
                    </CardContent>
                  </Card>
                )}

                {/* Items List */}
                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <Card key={item.id} className="overflow-hidden">
                      <CardContent className="p-4">
                        <div className="flex gap-4">
                          <div className="w-24 h-32 bg-muted overflow-hidden flex-shrink-0 rounded">
                            <img
                              src={item.image || '/placeholder.svg'}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start gap-2">
                              <div>
                                <h3 className="font-medium line-clamp-2">{item.name}</h3>
                                <p className="text-sm text-muted-foreground mt-1">Item #{item.id.slice(-6)}</p>
                              </div>
                              <button
                                onClick={() => removeFromCart(item.id)}
                                className="p-2 hover:bg-muted rounded-full transition-colors"
                                aria-label="Remove item"
                              >
                                <X className="h-4 w-4 text-muted-foreground" />
                              </button>
                            </div>
                            
                            <div className="flex items-center justify-between mt-4">
                              <div className="flex items-center border rounded-lg">
                                <button
                                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                  className="p-2 hover:bg-muted transition-colors"
                                  disabled={item.quantity <= 1}
                                >
                                  <Minus className="h-4 w-4" />
                                </button>
                                <span className="w-12 text-center font-medium">{item.quantity}</span>
                                <button
                                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                  className="p-2 hover:bg-muted transition-colors"
                                >
                                  <Plus className="h-4 w-4" />
                                </button>
                              </div>
                              <div className="text-right">
                                <p className="text-lg font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                                {item.quantity > 1 && (
                                  <p className="text-sm text-muted-foreground">${item.price.toFixed(2)} each</p>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Promo Code Section */}
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Tag className="h-5 w-5 text-primary" />
                      <span className="font-medium">Promo Code</span>
                    </div>
                    
                    {appliedPromo ? (
                      <div className="flex items-center justify-between bg-accent/50 p-3 rounded-lg">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-sm">
                            {appliedPromo.code}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            -{appliedPromo.type === 'percentage' ? `${appliedPromo.discount}%` : `$${appliedPromo.discount}`}
                          </span>
                        </div>
                        <button onClick={removePromo} className="text-sm text-destructive hover:underline">
                          Remove
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <Input
                          placeholder="Enter promo code"
                          value={promoCode}
                          onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                          className="uppercase"
                        />
                        <Button 
                          variant="outline" 
                          onClick={handleApplyPromo}
                          disabled={promoLoading || !promoCode.trim()}
                        >
                          {promoLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Apply'}
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Shipping Options */}
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2 mb-4">
                      <Package className="h-5 w-5 text-primary" />
                      <span className="font-medium">Shipping Method</span>
                    </div>
                    
                    <RadioGroup value={selectedShipping} onValueChange={setSelectedShipping}>
                      {SHIPPING_OPTIONS.map((option) => (
                        <div 
                          key={option.id}
                          className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-colors ${
                            selectedShipping === option.id ? 'border-primary bg-accent/30' : 'hover:bg-muted/50'
                          }`}
                          onClick={() => setSelectedShipping(option.id)}
                        >
                          <div className="flex items-center gap-3">
                            <RadioGroupItem value={option.id} id={option.id} />
                            <div>
                              <Label htmlFor={option.id} className="font-medium cursor-pointer">
                                {option.name}
                              </Label>
                              <p className="text-sm text-muted-foreground">{option.description}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="font-medium">
                              {option.price === 0 ? 'FREE' : `$${option.price.toFixed(2)}`}
                            </span>
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {option.estimatedDays}
                            </p>
                          </div>
                        </div>
                      ))}
                    </RadioGroup>
                  </CardContent>
                </Card>
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <Card className="sticky top-24">
                  <CardContent className="p-6">
                    <h2 className="font-semibold text-lg mb-4">Order Summary</h2>
                    
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Subtotal ({cartItems.length} items)</span>
                        <span>${subtotal.toFixed(2)}</span>
                      </div>
                      
                      {appliedPromo && (
                        <div className="flex justify-between text-green-600">
                          <span>Discount ({appliedPromo.code})</span>
                          <span>-${discountAmount.toFixed(2)}</span>
                        </div>
                      )}
                      
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Shipping</span>
                        <span>{shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}</span>
                      </div>
                      
                      <div className="flex justify-between text-muted-foreground">
                        <span>Tax</span>
                        <span>Calculated at checkout</span>
                      </div>
                    </div>
                    
                    <Separator className="my-4" />
                    
                    <div className="flex justify-between font-semibold text-lg mb-6">
                      <span>Estimated Total</span>
                      <span>${total.toFixed(2)}</span>
                    </div>

                    <Button
                      className="w-full"
                      size="lg"
                      onClick={() => navigate(`/store/${storeSlug}/checkout`, {
                        state: { 
                          shippingMethod: selectedShipping,
                          promoCode: appliedPromo?.code,
                          discountAmount,
                          shippingCost,
                        }
                      })}
                    >
                      Proceed to Checkout
                    </Button>
                    
                    <Button
                      variant="link"
                      className="w-full mt-2"
                      asChild
                    >
                      <Link to={`/store/${storeSlug}/products`}>Continue Shopping</Link>
                    </Button>

                    {/* Trust Badges */}
                    <div className="mt-6 pt-6 border-t">
                      <div className="grid grid-cols-2 gap-3 text-xs text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="h-4 w-4" />
                          <span>Secure Checkout</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Truck className="h-4 w-4" />
                          <span>Free Returns</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Gift className="h-4 w-4" />
                          <span>Gift Wrapping</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          <span>24/7 Support</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </main>

        <ThemedFooter storeName={store.name} storeSlug={store.slug} themeId={themeId} />
        <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} storeSlug={storeSlug!} />
      </div>
    </ThemeProvider>
  );
}
