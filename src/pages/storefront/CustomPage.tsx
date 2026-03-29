// Custom Page Renderer for Non-Homepage Pages
import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { isLaravelAuthEnabled } from '@/lib/laravelApi';
import { storefrontGetStore, storefrontGetProducts, storefrontGetCategories } from '@/lib/laravelStorefront';
import { ThemeProvider, applyTheme, getThemeOrDefault, ThemeId } from '@/themes';
import { Category, Product } from '@/themes/types';
import { ThemeAwareHeader } from '@/components/storefront/headers/ThemeAwareHeader';
import { ThemedFooter } from '@/components/storefront/common/ThemedFooter';
import { StorefrontSection } from '@/components/storefront/common/StorefrontSection';
import { CartDrawer } from '@/components/storefront/common/CartDrawer';
import { WishlistDrawer } from '@/components/storefront/common/WishlistDrawer';
import { CartProvider, useCart } from '@/hooks/useCart';
import { SectionConfig, getDefaultSections } from '@/lib/pageBuilderConfig';
import { Loader2 } from 'lucide-react';

interface StoreData {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  settings: unknown;
}

interface LivePreviewMessage {
  type: 'PAGEBUILDER_UPDATE';
  payload: {
    sections?: SectionConfig[];
    themeColors?: Record<string, string>;
    fonts?: { heading?: string; body?: string };
  };
}

function CustomPageContent() {
  const { storeSlug, pageSlug } = useParams();
  const [searchParams] = useSearchParams();
  const isPreviewMode = searchParams.get('preview') === 'true';
  
  const [store, setStore] = useState<StoreData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [hasRealProducts, setHasRealProducts] = useState(false);
  const [hasRealCategories, setHasRealCategories] = useState(false);
  const [loading, setLoading] = useState(true);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const { cartItems } = useCart();
  
  // Live preview state
  const [liveSections, setLiveSections] = useState<SectionConfig[] | null>(null);
  const [liveThemeColors, setLiveThemeColors] = useState<Record<string, string> | null>(null);

  const storeSettings = store?.settings as Record<string, unknown>;
  const themeId = (storeSettings?.themeId as ThemeId) || 'fashion';
  const theme = getThemeOrDefault(themeId);
  
  // Get sections for current page
  const pagesSections = storeSettings?.pagesSections as Record<string, SectionConfig[]> | undefined;
  const customPages = storeSettings?.customPages as Array<{ id: string; slug: string; name: string }> | undefined;
  
  // Find page by slug - check both pageSlug and if it matches a page id
  const currentPage = customPages?.find(p => p.slug === pageSlug || p.id === pageSlug);
  const pageId = currentPage?.id || pageSlug || '';
  
  // Use live sections in preview mode, otherwise use saved/default sections
  const savedSections = pagesSections?.[pageId] || [];
  const sections = liveSections || savedSections;

  // Listen for postMessage from PageBuilder
  useEffect(() => {
    if (!isPreviewMode) return;

    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'PAGEBUILDER_UPDATE') {
        const message = event.data as LivePreviewMessage;
        
        if (message.payload.sections) {
          setLiveSections(message.payload.sections);
        }
        
        if (message.payload.themeColors) {
          setLiveThemeColors(message.payload.themeColors);
          applyLiveColors(message.payload.themeColors);
        }
        
        if (message.payload.fonts) {
          applyLiveFonts(message.payload.fonts);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    window.parent.postMessage({ type: 'STOREFRONT_READY' }, '*');

    return () => window.removeEventListener('message', handleMessage);
  }, [isPreviewMode]);

  // Apply live theme colors
  const applyLiveColors = useCallback((colors: Record<string, string>) => {
    const root = document.documentElement;
    Object.entries(colors).forEach(([key, value]) => {
      root.style.setProperty(`--${key}`, value);
    });
  }, []);

  // Apply live fonts
  const applyLiveFonts = useCallback((fonts: { heading?: string; body?: string }) => {
    const root = document.documentElement;
    if (fonts.heading) {
      root.style.setProperty('--font-display', fonts.heading);
    }
    if (fonts.body) {
      root.style.setProperty('--font-body', fonts.body);
    }
  }, []);

  useEffect(() => {
    if (storeSlug) {
      loadStore();
    }
  }, [storeSlug]);

  useEffect(() => {
    if (store) {
      applyTheme(theme);
      
      // Apply saved theme colors
      const savedColors = storeSettings?.themeColors as Record<string, string> | undefined;
      if (savedColors && !liveThemeColors) {
        applyLiveColors(savedColors);
      }
      
      // Apply saved fonts
      const savedFonts = storeSettings?.fonts as { heading?: string; body?: string } | undefined;
      if (savedFonts) {
        applyLiveFonts(savedFonts);
      }
    }
  }, [store, theme, storeSettings, liveThemeColors, applyLiveColors, applyLiveFonts]);

  async function loadStore() {
    if (isLaravelAuthEnabled()) {
      try {
        const [s, productsRes, cats] = await Promise.all([
          storefrontGetStore(storeSlug!),
          storefrontGetProducts(storeSlug!, { per_page: 20 }),
          storefrontGetCategories(storeSlug!),
        ]);

        setStore({ id: s.id, name: s.name, slug: s.slug, logo_url: s.logo_url, settings: s.settings ?? {} });

        const mappedProducts = productsRes.data.map(p => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          price: p.price,
          compareAtPrice: p.compare_at_price ?? undefined,
          images: Array.isArray(p.images) ? p.images : [],
          description: p.description ?? undefined,
          shortDescription: p.short_description ?? undefined,
          tags: p.tags ?? [],
        }));
        setHasRealProducts(mappedProducts.length > 0);
        setProducts(mappedProducts);

        const mappedCats = cats.map(c => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          image: c.image_url ?? undefined,
          description: c.description ?? undefined,
        }));
        setHasRealCategories(mappedCats.length > 0);
        setCategories(mappedCats);
      } catch {
        // store not found
      }
      setLoading(false);
      return;
    }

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

    if (productsData && productsData.length > 0) {
      setHasRealProducts(true);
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
    } else {
      setHasRealProducts(false);
      setProducts([]);
    }

    // Load categories
    const { data: categoriesData } = await supabase
      .from('categories')
      .select('id, name, slug, image_url, description')
      .eq('store_id', storeData.id)
      .eq('is_active', true)
      .is('parent_id', null)
      .order('sort_order');

    if (categoriesData && categoriesData.length > 0) {
      setHasRealCategories(true);
      setCategories(categoriesData.map(c => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        image: c.image_url || undefined,
        description: c.description || undefined,
      })));
    } else {
      setHasRealCategories(false);
      setCategories([]);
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

  // Page not found within store
  if (!currentPage && !isPreviewMode && sections.length === 0) {
    return (
      <ThemeProvider initialThemeId={themeId}>
        <div className="min-h-screen bg-background text-foreground">
          <ThemeAwareHeader
            storeName={store.name}
            logoUrl={store.logo_url}
            storeSlug={store.slug}
            themeId={themeId}
            cartCount={cartItems.length}
            storeId={store.id}
            onCartClick={() => setCartOpen(true)}
            onWishlistClick={() => setWishlistOpen(true)}
          />
          <main className="container mx-auto px-4 py-20 text-center">
            <h1 className="text-3xl font-bold mb-4">Page Not Found</h1>
            <p className="text-muted-foreground mb-8">The page you're looking for doesn't exist.</p>
            <Link 
              to={`/store/${store.slug}`} 
              className="text-primary hover:underline"
            >
              Return to Homepage
            </Link>
          </main>
          <ThemedFooter storeName={store.name} storeSlug={store.slug} themeId={themeId} />
        </div>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider initialThemeId={themeId}>
      <div id="storefront-root" className="min-h-screen bg-background text-foreground">
        <ThemeAwareHeader
          storeName={store.name}
          logoUrl={store.logo_url}
          storeSlug={store.slug}
          themeId={themeId}
          cartCount={cartItems.length}
          storeId={store.id}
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
              hasRealProducts={hasRealProducts}
              hasRealCategories={hasRealCategories}
            />
          ))}
          
          {sections.length === 0 && (
            <div className="container mx-auto px-4 py-20 text-center">
              <p className="text-muted-foreground">This page has no content yet.</p>
            </div>
          )}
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

export default function CustomPage() {
  const { storeSlug } = useParams();
  
  return (
    <CartProvider storeSlug={storeSlug}>
      <CustomPageContent />
    </CartProvider>
  );
}
