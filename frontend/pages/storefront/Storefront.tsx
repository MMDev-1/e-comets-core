'use client';
// Unified Storefront - Renders Any Theme with Live Preview Support
// Renovated architecture with unified theme components
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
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

export interface StorefrontInitialData {
  store: StoreData;
  products: Product[];
  categories: Category[];
}

function StorefrontContent({ initialData }: { initialData?: StorefrontInitialData }) {
  const { storeSlug } = useParams() as any;
  const searchParams = useSearchParams();
  const isPreviewMode = searchParams?.get('preview') === 'true';

  const [store, setStore] = useState<StoreData | null>(initialData?.store ?? null);
  const [products, setProducts] = useState<Product[]>(initialData?.products ?? []);
  const [categories, setCategories] = useState<Category[]>(initialData?.categories ?? []);
  const [hasRealProducts, setHasRealProducts] = useState((initialData?.products?.length ?? 0) > 0);
  const [hasRealCategories, setHasRealCategories] = useState((initialData?.categories?.length ?? 0) > 0);
  const [loading, setLoading] = useState(!initialData);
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
    if (storeSlug && !initialData) {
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
    const storeData = await api.get<StoreData>(`/storefront/${storeSlug}/store`);

    if (!storeData) {
      setLoading(false);
      return;
    }

    setStore(storeData);

    // Load products
    const productsData = await api.get<any[]>(`/storefront/${storeSlug}/products?limit=20`);

    const hasProducts = productsData && productsData.length > 0;
    setHasRealProducts(!!hasProducts);

    if (hasProducts) {
      setProducts(productsData.map((p: any) => ({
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
      setProducts([]);
    }

    // Load categories
    const categoriesData = await api.get<any[]>(`/storefront/${storeSlug}/categories`);

    const hasCategories = categoriesData && categoriesData.length > 0;
    setHasRealCategories(!!hasCategories);

    if (hasCategories) {
      setCategories(categoriesData.map((c: any) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        image: c.image_url || undefined,
        description: c.description || undefined,
      })));
    } else {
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
          <Link href="/" className="text-primary underline mt-4 inline-block">Go Home</Link>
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

export default function Storefront({ initialData }: { initialData?: StorefrontInitialData }) {
  const { storeSlug } = useParams() as any;

  return (
    <CartProvider storeSlug={storeSlug}>
      <StorefrontContent initialData={initialData} />
    </CartProvider>
  );
}
