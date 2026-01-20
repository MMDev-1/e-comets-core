// Customer Account Page
import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { ThemeProvider, applyTheme, getThemeOrDefault } from '@/themes';
import { Category } from '@/themes/types';
import { FashionHeader } from '@/components/storefront/fashion/FashionHeader';
import { FashionFooter } from '@/components/storefront/fashion/FashionFooter';
import { CartDrawer } from '@/components/storefront/common/CartDrawer';
import { MegaMenu } from '@/components/storefront/common/MegaMenu';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { Loader2, User, Package, Heart, MapPin, LogOut } from 'lucide-react';

export default function CustomerAccount() {
  const { storeSlug } = useParams();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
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

  const handleSignOut = async () => {
    await signOut();
    navigate(`/store/${storeSlug}`);
  };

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
          onCartClick={() => setCartOpen(true)}
          onWishlistClick={() => {}}
          onMenuClick={() => setMegaMenuOpen(true)}
          categories={categories}
        />

        <main className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-8 uppercase tracking-tight">My Account</h1>

          {!user ? (
            <div className="max-w-md mx-auto text-center py-16">
              <User className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Sign in to your account</h2>
              <p className="text-muted-foreground mb-6">
                Access your orders, wishlist, and account settings
              </p>
              <Button asChild className="w-full mb-2">
                <Link to="/auth">Sign In</Link>
              </Button>
              <Button asChild variant="outline" className="w-full">
                <Link to="/auth?mode=signup">Create Account</Link>
              </Button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <User className="h-5 w-5" />
                    Profile
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">{user.email}</p>
                  <Button variant="outline" size="sm">Edit Profile</Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Package className="h-5 w-5" />
                    Orders
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">View your order history</p>
                  <Button variant="outline" size="sm">View Orders</Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Heart className="h-5 w-5" />
                    Wishlist
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">Your saved items</p>
                  <Button variant="outline" size="sm" asChild>
                    <Link to={`/store/${storeSlug}/wishlist`}>View Wishlist</Link>
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <MapPin className="h-5 w-5" />
                    Addresses
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">Manage shipping addresses</p>
                  <Button variant="outline" size="sm">Manage Addresses</Button>
                </CardContent>
              </Card>

              <Card className="md:col-span-2 lg:col-span-1">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <LogOut className="h-5 w-5" />
                    Sign Out
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Button variant="outline" size="sm" onClick={handleSignOut}>
                    Sign Out
                  </Button>
                </CardContent>
              </Card>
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
