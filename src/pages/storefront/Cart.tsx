// Cart Page
import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { ThemeProvider, applyTheme, getThemeOrDefault } from '@/themes';
import { Category } from '@/themes/types';
import { FashionHeader } from '@/components/storefront/fashion/FashionHeader';
import { FashionFooter } from '@/components/storefront/fashion/FashionFooter';
import { MegaMenu } from '@/components/storefront/common/MegaMenu';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useCart } from '@/hooks/useCart';
import { Loader2, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';

export default function Cart() {
  const { storeSlug } = useParams();
  const navigate = useNavigate();
  const [store, setStore] = useState<any>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const { cartItems, removeFromCart, updateQuantity, cartTotal, clearCart } = useCart();

  useEffect(() => {
    if (storeSlug) loadStore();
  }, [storeSlug]);

  useEffect(() => {
    if (store) {
      const themeId = (store.settings as any)?.themeId || 'fashion';
      applyTheme(getThemeOrDefault(themeId));
    }
  }, [store]);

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
        <FashionHeader
          storeName={store.name}
          logoUrl={store.logo_url}
          storeSlug={store.slug}
          cartCount={cartItems.length}
          onCartClick={() => {}}
          onWishlistClick={() => {}}
          onMenuClick={() => setMegaMenuOpen(true)}
          categories={categories}
        />

        <main className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-8 uppercase tracking-tight">Shopping Bag</h1>

          {cartItems.length === 0 ? (
            <div className="text-center py-16">
              <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Your bag is empty</h2>
              <p className="text-muted-foreground mb-6">Start shopping to add items to your bag</p>
              <Button asChild>
                <Link to={`/store/${storeSlug}/products`}>Continue Shopping</Link>
              </Button>
            </div>
          ) : (
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Cart Items */}
              <div className="lg:col-span-2 space-y-4">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex gap-4 p-4 border">
                    <div className="w-24 h-32 bg-muted overflow-hidden flex-shrink-0">
                      <img
                        src={item.image || '/placeholder.svg'}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium mb-1">{item.name}</h3>
                      <p className="text-lg font-semibold">${item.price.toFixed(2)}</p>
                      <div className="flex items-center gap-4 mt-4">
                        <div className="flex items-center border">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="p-2 hover:bg-muted"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="w-10 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="p-2 hover:bg-muted"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-1">
                <div className="border p-6">
                  <h2 className="font-semibold mb-4 uppercase tracking-wider">Order Summary</h2>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span>${cartTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Shipping</span>
                      <span>Calculated at checkout</span>
                    </div>
                  </div>
                  <Separator className="my-4" />
                  <div className="flex justify-between font-semibold text-lg">
                    <span>Total</span>
                    <span>${cartTotal.toFixed(2)}</span>
                  </div>
                  <Button
                    className="w-full mt-6 rounded-none"
                    size="lg"
                    onClick={() => navigate(`/store/${storeSlug}/checkout`)}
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
                </div>
              </div>
            </div>
          )}
        </main>

        <FashionFooter storeName={store.name} storeSlug={store.slug} />
        <MegaMenu open={megaMenuOpen} onClose={() => setMegaMenuOpen(false)} categories={categories} storeSlug={storeSlug!} />
      </div>
    </ThemeProvider>
  );
}
