import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useCart } from '@/hooks/useCart';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Minus, Plus, X, ShoppingBag, Lock, MessageCircle, ArrowLeft } from 'lucide-react';
import { ThemeId, applyThemeToDocument } from '@/lib/themes';
import { StorefrontShell } from '@/components/storefront/StorefrontShell';

interface Category {
  id: string;
  name: string;
  slug: string;
  image_url?: string | null;
  parent_id: string | null;
}

interface StoreData {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  logo_url?: string | null;
  banner_url?: string | null;
  theme: string;
  settings?: any;
}

export default function Cart() {
  const { storeSlug } = useParams();
  const { cartItems, removeFromCart, updateQuantity, cartTotal } = useCart();
  const [store, setStore] = useState<StoreData | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStoreData() {
      if (!storeSlug) return;
      
      const { data: storeData } = await supabase
        .from('stores')
        .select('id, name, slug, description, logo_url, banner_url, theme, settings')
        .eq('slug', storeSlug)
        .maybeSingle();
      
      if (storeData) {
        setStore(storeData);
        applyThemeToDocument(storeData.theme as ThemeId, false);

        const { data: cats } = await supabase
          .from('categories')
          .select('id, name, slug, image_url, parent_id')
          .eq('store_id', storeData.id)
          .eq('is_active', true)
          .order('sort_order');
        
        if (cats) setCategories(cats);
      }
      
      setLoading(false);
    }
    
    fetchStoreData();
    return () => { document.documentElement.removeAttribute('style'); };
  }, [storeSlug]);

  if (loading || !store) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-12 w-12 rounded-full border-2 border-foreground/20 border-t-foreground animate-spin" />
      </div>
    );
  }

  const storeWhatsApp = store?.settings?.contactInfo?.whatsapp || '';

  // Empty cart content
  if (cartItems.length === 0) {
    return (
      <StorefrontShell
        store={store}
        categories={categories}
        breadcrumbs={[{ label: 'Shopping Bag' }]}
        pageTitle="Your Bag is Empty"
        pageSubtitle="Explore our collection to find something you love"
      >
        <div className="container mx-auto px-4 py-16 text-center">
          <ShoppingBag className="h-16 w-16 mx-auto text-muted-foreground/20 mb-6" strokeWidth={1} />
          <Button asChild className="h-12 px-8 bg-foreground text-background hover:bg-foreground/90">
            <Link to={`/store/${storeSlug}`}>
              Continue Shopping
            </Link>
          </Button>
        </div>
      </StorefrontShell>
    );
  }

  return (
    <StorefrontShell
      store={store}
      categories={categories}
      breadcrumbs={[{ label: 'Shopping Bag' }]}
      pageTitle="Shopping Bag"
      pageSubtitle={`${cartItems.length} ${cartItems.length === 1 ? 'item' : 'items'}`}
    >
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-16">
          {/* Cart Items */}
          <div className="lg:col-span-7 xl:col-span-8">
            <div className="space-y-0">
              {cartItems.map((item, index) => (
                <div key={item.id}>
                  <div className="flex gap-6 py-6">
                    {/* Image */}
                    <Link to={`/store/${storeSlug}`} className="w-24 md:w-32 aspect-[3/4] bg-muted/30 flex-shrink-0 overflow-hidden">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center">
                          <ShoppingBag className="h-8 w-8 text-muted-foreground/20" />
                        </div>
                      )}
                    </Link>

                    {/* Details */}
                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div>
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="text-sm font-medium text-foreground line-clamp-2">
                              {item.name}
                            </h3>
                            <p className="text-sm text-muted-foreground mt-1">
                              ${item.price.toFixed(2)}
                            </p>
                          </div>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="p-1.5 text-muted-foreground hover:text-foreground transition-colors"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-end justify-between mt-4">
                        {/* Quantity */}
                        <div className="flex items-center border border-border/50">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="h-9 w-9 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-10 text-center text-sm font-medium">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="h-9 w-9 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        {/* Line Total */}
                        <span className="text-sm font-medium text-foreground">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                  {index < cartItems.length - 1 && <Separator className="bg-border/30" />}
                </div>
              ))}
            </div>

            {/* Continue Shopping */}
            <div className="mt-8 pt-6 border-t border-border/30">
              <Link 
                to={`/store/${storeSlug}`}
                className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Continue Shopping
              </Link>
            </div>
          </div>

          {/* Summary */}
          <div className="lg:col-span-5 xl:col-span-4">
            <div className="lg:sticky lg:top-24">
              <div className="bg-muted/20 p-6 md:p-8">
                <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-foreground mb-6">
                  Order Summary
                </h2>

                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium text-foreground">${cartTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className="text-muted-foreground">Calculated at checkout</span>
                  </div>
                </div>

                <Separator className="my-6 bg-border/30" />

                <div className="flex justify-between">
                  <span className="text-sm font-medium text-foreground">Total</span>
                  <span className="text-lg font-medium text-foreground">${cartTotal.toFixed(2)}</span>
                </div>

                <Button 
                  asChild 
                  className="w-full h-12 mt-6 bg-foreground text-background hover:bg-foreground/90 text-xs font-medium uppercase tracking-wider"
                >
                  <Link to={`/store/${storeSlug}/checkout`}>
                    Proceed to Checkout
                  </Link>
                </Button>

                <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                  <Lock className="h-3 w-3" />
                  <span>Secure checkout</span>
                </div>

                {storeWhatsApp && (
                  <button
                    onClick={() => {
                      const formattedNumber = storeWhatsApp.replace(/[\s-]/g, '').replace(/^\+/, '');
                      const itemsList = cartItems.map(item => `• ${item.name} (x${item.quantity})`).join('\n');
                      const message = encodeURIComponent(
                        `Hi! I have some questions about my cart at ${store.name}:\n\n${itemsList}\n\nTotal: $${cartTotal.toFixed(2)}`
                      );
                      window.open(`https://wa.me/${formattedNumber}?text=${message}`, '_blank', 'noopener,noreferrer');
                    }}
                    className="w-full mt-4 h-10 flex items-center justify-center gap-2 border border-green-500 text-green-600 hover:bg-green-50 rounded text-xs font-medium transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Questions? Chat on WhatsApp
                  </button>
                )}
              </div>

              {/* Trust Elements */}
              <div className="mt-6 text-center">
                <p className="text-xs text-muted-foreground mb-4">We accept</p>
                <div className="flex items-center justify-center gap-4">
                  <span className="text-xs text-muted-foreground border border-border/30 px-3 py-1.5 rounded">Visa</span>
                  <span className="text-xs text-muted-foreground border border-border/30 px-3 py-1.5 rounded">Mastercard</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}
