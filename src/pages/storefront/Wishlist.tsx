// Wishlist Page
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { ThemeProvider, applyTheme, getThemeOrDefault } from '@/themes';
import { Category } from '@/themes/types';
import { FashionHeader } from '@/components/storefront/fashion/FashionHeader';
import { FashionFooter } from '@/components/storefront/fashion/FashionFooter';
import { CartDrawer } from '@/components/storefront/common/CartDrawer';
import { MegaMenu } from '@/components/storefront/common/MegaMenu';
import { Button } from '@/components/ui/button';
import { useCart } from '@/hooks/useCart';
import { Loader2, Heart } from 'lucide-react';

export default function Wishlist() {
  const { storeSlug } = useParams();
  const [store, setStore] = useState<any>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [cartOpen, setCartOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const { cartItems } = useCart();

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

  // TODO: Connect to actual wishlist state
  const wishlistItems: any[] = [];

  return (
    <ThemeProvider>
      <div id="storefront-root" className="min-h-screen bg-background">
        <FashionHeader
          storeName={store.name}
          logoUrl={store.logo_url}
          storeSlug={store.slug}
          cartCount={cartItems.length}
          onCartClick={() => setCartOpen(true)}
          onWishlistClick={() => {}}
          onMenuClick={() => setMegaMenuOpen(true)}
          categories={categories}
        />

        <main className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-8 uppercase tracking-tight">Wishlist</h1>

          {wishlistItems.length === 0 ? (
            <div className="text-center py-16">
              <Heart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Your wishlist is empty</h2>
              <p className="text-muted-foreground mb-6">Save your favorite items here</p>
              <Button asChild>
                <Link to={`/store/${storeSlug}/products`}>Start Shopping</Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {/* Wishlist items would go here */}
            </div>
          )}
        </main>

        <FashionFooter storeName={store.name} storeSlug={store.slug} />
        <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} storeSlug={storeSlug!} />
        <MegaMenu open={megaMenuOpen} onClose={() => setMegaMenuOpen(false)} categories={categories} storeSlug={storeSlug!} />
      </div>
    </ThemeProvider>
  );
}
