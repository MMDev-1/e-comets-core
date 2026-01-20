// Fashion Storefront - Zara/ASOS Inspired
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { ThemeProvider, applyTheme, getThemeOrDefault } from '@/themes';
import { Product, Category } from '@/themes/types';
import { FashionHeader } from '@/components/storefront/fashion/FashionHeader';
import { FashionHero } from '@/components/storefront/fashion/FashionHero';
import { FashionCategories } from '@/components/storefront/fashion/FashionCategories';
import { FashionProductGrid } from '@/components/storefront/fashion/FashionProductGrid';
import { FashionFooter } from '@/components/storefront/fashion/FashionFooter';
import { CartDrawer } from '@/components/storefront/common/CartDrawer';
import { WishlistDrawer } from '@/components/storefront/common/WishlistDrawer';
import { MegaMenu } from '@/components/storefront/common/MegaMenu';
import { useCart } from '@/hooks/useCart';
import { Loader2 } from 'lucide-react';

interface StoreData {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  settings: unknown;
}

export default function Storefront() {
  const { storeSlug } = useParams();
  const [store, setStore] = useState<StoreData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const { cartItems } = useCart();

  useEffect(() => {
    if (storeSlug) {
      loadStore();
    }
  }, [storeSlug]);

  useEffect(() => {
    if (store) {
      const themeId = (store.settings as { themeId?: string })?.themeId || 'fashion';
      const theme = getThemeOrDefault(themeId);
      applyTheme(theme);
    }
  }, [store]);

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
    <ThemeProvider initialThemeId={((store.settings as Record<string, unknown>)?.themeId as any) || 'fashion'}>
      <div id="storefront-root" className="min-h-screen bg-background text-foreground">
        <FashionHeader
          storeName={store.name}
          logoUrl={store.logo_url}
          storeSlug={store.slug}
          cartCount={cartItems.length}
          onCartClick={() => setCartOpen(true)}
          onWishlistClick={() => setWishlistOpen(true)}
          onMenuClick={() => setMegaMenuOpen(true)}
          categories={categories}
        />

        <main>
          <FashionHero storeSlug={store.slug} />
          
          {categories.length > 0 && (
            <FashionCategories categories={categories} storeSlug={store.slug} />
          )}

          <FashionProductGrid 
            products={products} 
            storeSlug={store.slug}
            title="New Arrivals"
          />
        </main>

        <FashionFooter storeName={store.name} storeSlug={store.slug} />

        <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} storeSlug={store.slug} />
        <WishlistDrawer open={wishlistOpen} onClose={() => setWishlistOpen(false)} storeSlug={store.slug} />
        <MegaMenu 
          open={megaMenuOpen} 
          onClose={() => setMegaMenuOpen(false)} 
          categories={categories}
          storeSlug={store.slug}
        />
      </div>
    </ThemeProvider>
  );
}
