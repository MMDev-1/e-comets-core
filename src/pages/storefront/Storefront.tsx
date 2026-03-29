// Unified Storefront - Renders Any Theme with Live Preview Support
// Renovated architecture with unified theme components
import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { isLaravelAuthEnabled } from '@/lib/laravelApi';
import { storefrontGetStore, storefrontGetProducts, storefrontGetCategories } from '@/lib/laravelStorefront';
import { ThemeProvider, applyTheme, getThemeOrDefault, ThemeId } from '@/themes';
import { Category, Product } from '@/themes/types';
import { ThemeAwareHeader } from '@/components/storefront/headers/ThemeAwareHeader';
import { ThemedFooter } from '@/components/storefront/common/ThemedFooter';
import { UnifiedSectionRenderer } from '@/components/storefront/sections';
import { CartDrawer } from '@/components/storefront/common/CartDrawer';
import { WishlistDrawer } from '@/components/storefront/common/WishlistDrawer';
import { TrialExpiredNotice } from '@/components/storefront/common/TrialExpiredNotice';
import { CartProvider, useCart } from '@/hooks/useCart';
import { SectionConfig, getDefaultSections } from '@/lib/pageBuilderConfig';
import { Loader2 } from 'lucide-react';
import { SEOHead, createHomepageSEO } from '@/components/seo/SEOHead';

interface StoreData {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  settings: unknown;
  is_active: boolean;
  subscription_status: string;
  trial_ends_at: string | null;
}

interface LivePreviewMessage {
  type: 'PAGEBUILDER_UPDATE';
  payload: {
    sections?: SectionConfig[];
    themeColors?: Record<string, string>;
    fonts?: { heading?: string; body?: string };
  };
}

function StorefrontContent() {
  const { storeSlug } = useParams();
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
  
  // Use live sections in preview mode, otherwise use saved/default sections
  const savedSections = storeSettings?.pageBuilderSections as SectionConfig[] | undefined;
  const sections = liveSections || savedSections || getDefaultSections(themeId);

  // Apply live theme colors
  const applyLiveColors = useCallback((colors: Record<string, string>) => {
    const root = document.documentElement;
    Object.entries(colors).forEach(([key, value]) => {
      root.style.setProperty(`--${key}`, value);
    });
  }, []);
  
  // Apply live fonts
  const applyLiveFonts = useCallback((newFonts: { heading?: string; body?: string }) => {
    const root = document.documentElement;
    if (newFonts.heading) {
      root.style.setProperty('--font-display', newFonts.heading);
    }
    if (newFonts.body) {
      root.style.setProperty('--font-body', newFonts.body);
    }
  }, []);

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
  }, [isPreviewMode, applyLiveColors, applyLiveFonts]);

  useEffect(() => {
    if (storeSlug) {
      loadStore();
    }
  }, [storeSlug]);

  useEffect(() => {
    if (store) {
      applyTheme(theme);
      
      // Apply saved theme colors if available
      const savedColors = storeSettings?.themeColors as Record<string, string> | undefined;
      if (savedColors && !liveThemeColors) {
        applyLiveColors(savedColors);
      }
    }
  }, [store, theme, storeSettings, liveThemeColors, applyLiveColors]);

  async function loadStore() {
    if (isLaravelAuthEnabled()) {
      try {
        const [s, productsRes, cats] = await Promise.all([
          storefrontGetStore(storeSlug!),
          storefrontGetProducts(storeSlug!, { per_page: 20 }),
          storefrontGetCategories(storeSlug!),
        ]);

        setStore({
          id: s.id,
          name: s.name,
          slug: s.slug,
          logo_url: s.logo_url,
          settings: s.settings ?? {},
          is_active: s.is_active,
          subscription_status: s.subscription_status ?? 'trial',
          trial_ends_at: s.trial_ends_at,
        });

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
          isFeatured: p.is_featured,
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
        // store not found or API unreachable
      }
      setLoading(false);
      return;
    }

    const { data: storeData } = await supabase
      .from('stores')
      .select('id, name, slug, logo_url, settings, is_active, subscription_status, trial_ends_at')
      .eq('slug', storeSlug)
      .single();

    if (!storeData) {
      setLoading(false);
      return;
    }

    setStore(storeData);

    // Load products - check if store has ANY products
    const { data: productsData } = await supabase
      .from('products')
      .select('id, name, slug, price, compare_at_price, images, description, short_description, is_featured, tags')
      .eq('store_id', storeData.id)
      .eq('is_active', true)
      .limit(20);

    // Only set hasRealProducts to true if we actually have products
    const hasProducts = productsData && productsData.length > 0;
    setHasRealProducts(hasProducts);

    if (hasProducts) {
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
      // No products - will use demo data
      setProducts([]);
    }

    // Load categories - check if store has ANY categories
    const { data: categoriesData } = await supabase
      .from('categories')
      .select('id, name, slug, image_url, description')
      .eq('store_id', storeData.id)
      .eq('is_active', true)
      .is('parent_id', null)
      .order('sort_order');

    // Only set hasRealCategories to true if we actually have categories
    const hasCategories = categoriesData && categoriesData.length > 0;
    setHasRealCategories(hasCategories);

    if (hasCategories) {
      setCategories(categoriesData.map(c => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        image: c.image_url || undefined,
        description: c.description || undefined,
      })));
    } else {
      // No categories - will use demo data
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

  // Check if store is accessible (not suspended, trial not expired)
  const isTrialExpired = store.subscription_status === 'trial' && 
    store.trial_ends_at && 
    new Date(store.trial_ends_at) < new Date();
  
  const isSuspended = !store.is_active;
  const isCanceled = store.subscription_status === 'canceled';

  if (isTrialExpired) {
    return <TrialExpiredNotice storeName={store.name} reason="trial_expired" />;
  }

  if (isSuspended) {
    return <TrialExpiredNotice storeName={store.name} reason="suspended" />;
  }

  if (isCanceled) {
    return <TrialExpiredNotice storeName={store.name} reason="inactive" />;
  }

  // Get store description from settings if available
  const storeDescription = (storeSettings?.description as string) || 
    `Shop the latest products at ${store.name}. Browse our collection and find great deals.`;
  
  // Get custom domain from settings if available
  const customDomain = storeSettings?.customDomain as string | undefined;
  
  // Generate SEO props with tenant-specific canonical URL
  const seoProps = createHomepageSEO(store.name, storeDescription, store.slug, customDomain);

  return (
    <ThemeProvider initialThemeId={themeId}>
      <SEOHead {...seoProps} />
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
            <UnifiedSectionRenderer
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
