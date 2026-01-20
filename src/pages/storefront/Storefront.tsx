// Unified Storefront - Renders Any Theme
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { ThemeProvider, applyTheme, getThemeOrDefault, ThemeId } from '@/themes';
import { Category, Product } from '@/themes/types';
import { ThemedHeader } from '@/components/storefront/common/ThemedHeader';
import { ThemedFooter } from '@/components/storefront/common/ThemedFooter';
import { StorefrontSection } from '@/components/storefront/common/StorefrontSection';
import { CartDrawer } from '@/components/storefront/common/CartDrawer';
import { WishlistDrawer } from '@/components/storefront/common/WishlistDrawer';
import { CartProvider, useCart } from '@/hooks/useCart';
import { getDefaultSections } from '@/lib/pageBuilderConfig';
import { getDemoContent } from '@/lib/demoContent';
import { Loader2 } from 'lucide-react';

interface StoreData {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  settings: unknown;
}

function StorefrontContent() {
  const { storeSlug } = useParams();
  const [store, setStore] = useState<StoreData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const { cartItems } = useCart();

  const themeId = ((store?.settings as Record<string, unknown>)?.themeId as ThemeId) || 'fashion';
  const theme = getThemeOrDefault(themeId);
  const sections = getDefaultSections(themeId);

  useEffect(() => {
    if (storeSlug) {
      loadStore();
    }
  }, [storeSlug]);

  useEffect(() => {
    if (store) {
      applyTheme(theme);
    }
  }, [store, theme]);

  async function loadStore() {
    const { data: storeData } = await supabase
      .from('stores')
      .select('id, name, slug, logo_url, settings')
      .eq('slug', storeSlug)
      .single();

    if (!storeData) {
      setLoading(false);
      return;
    }

    setStore(storeData);

    // Load products
    const { data: productsData } = await supabase
      .from('products')
      .select('id, name, slug, price, compare_at_price, images, description, short_description, is_featured, tags')
      .eq('store_id', storeData.id)
      .eq('is_active', true)
      .limit(20);

    if (productsData) {
      setProducts(productsData.map(p => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: p.price,
        compareAtPrice: p.compare_at_price || undefined,
        images: Array.isArray(p.images) ? p.images as string[] : [],
        description: p.description || undefined,
        shortDescription: p.short_description || undefined,
        tags: p.tags || [],
      })));
    }

    // Load categories
    const { data: categoriesData } = await supabase
      .from('categories')
      .select('id, name, slug, image_url, description')
      .eq('store_id', storeData.id)
      .eq('is_active', true)
      .is('parent_id', null)
      .order('sort_order');

    if (categoriesData) {
      setCategories(categoriesData.map(c => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        image: c.image_url || undefined,
        description: c.description || undefined,
      })));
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
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Store Not Found</h1>
          <p className="text-muted-foreground">The store you're looking for doesn't exist.</p>
          <Link to="/" className="text-primary underline mt-4 inline-block">Go Home</Link>
        </div>
      </div>
    );
  }

  return (
    <ThemeProvider initialThemeId={themeId}>
      <div id="storefront-root" className="min-h-screen bg-background text-foreground">
        <ThemedHeader
          storeName={store.name}
          logoUrl={store.logo_url}
          storeSlug={store.slug}
          themeId={themeId}
          cartCount={cartItems.length}
          categories={categories}
          onCartClick={() => setCartOpen(true)}
          onWishlistClick={() => setWishlistOpen(true)}
        />

        <main>
          {sections.filter(s => s.enabled).map((section) => (
            <StorefrontSection
              key={section.id}
              section={section}
              themeId={themeId}
              storeSlug={store.slug}
              products={products}
              categories={categories}
            />
          ))}
        </main>

        <ThemedFooter 
          storeName={store.name} 
          storeSlug={store.slug} 
          themeId={themeId} 
        />

        <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} storeSlug={store.slug} />
        <WishlistDrawer open={wishlistOpen} onClose={() => setWishlistOpen(false)} storeSlug={store.slug} />
      </div>
    </ThemeProvider>
  );
}

export default function Storefront() {
  const { storeSlug } = useParams();
  
  return (
    <CartProvider storeSlug={storeSlug}>
      <StorefrontContent />
    </CartProvider>
  );
}
