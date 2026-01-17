import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Store as StoreIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { useCart } from '@/hooks/useCart';
import { WishlistProvider } from '@/hooks/useWishlist';
import { ThemeId, applyThemeToDocument } from '@/lib/themes';
import { fetchPriceRules, applyPriceRule, AppliedPrice } from '@/lib/priceRules';
import { applyMerchantTheme } from '@/lib/themeConfig';
import { ThemeBuilderConfig, applyThemeStyles, removeStorefrontThemeStyles } from '@/lib/themeBuilder';
import { motion } from 'framer-motion';
import { PageLoader } from './PageTransitions';
import { V2StorefrontRenderer } from './v2/V2StorefrontRenderer';
import { V2SectionConfig } from './v2/registry';
import { SectionInstance, StoreThemeConfig, BusinessType } from '@/lib/business-types/types';

interface StoreData {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  theme: ThemeId;
  logo_url: string | null;
  banner_url: string | null;
  primary_color: string;
  settings: {
    pageBuilderConfig?: { pages: Record<string, V2SectionConfig[]>; updatedAt?: string };
    storeThemeConfig?: StoreThemeConfig; // New PageBuilder config
    themeBuilderConfig?: ThemeBuilderConfig;
    themeConfig?: any;
  } | null;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  short_description: string | null;
  price: number;
  compare_at_price: number | null;
  images: string[];
  is_featured: boolean;
  category_id: string | null;
  appliedPrice?: AppliedPrice;
}

interface Category {
  id: string;
  name: string;
  slug: string;
  image_url?: string | null;
  parent_id?: string | null;
  children?: Category[];
}

export default function ThemedStorefront() {
  const { storeSlug } = useParams();
  const [store, setStore] = useState<StoreData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    if (storeSlug) fetchStore();
    return () => { removeStorefrontThemeStyles(); };
  }, [storeSlug]);

  async function fetchStore() {
    try {
      const { data: storeData, error: storeError } = await supabase
        .from('stores')
        .select('id, name, slug, description, theme, logo_url, banner_url, primary_color, settings')
        .eq('slug', storeSlug)
        .eq('is_active', true)
        .maybeSingle();

      if (storeError || !storeData) { setLoading(false); return; }

      setStore(storeData as StoreData);
      
      // Apply theme styles
      const themeBuilderConfig = (storeData.settings as any)?.themeBuilderConfig;
      const merchantThemeConfig = (storeData.settings as any)?.themeConfig;
      
      if (themeBuilderConfig) {
        applyThemeStyles(themeBuilderConfig);
      } else if (merchantThemeConfig) {
        applyMerchantTheme(merchantThemeConfig, false);
      } else {
        applyThemeToDocument(storeData.theme as ThemeId, false);
      }

      // Fetch categories
      const { data: categoriesData } = await supabase
        .from('categories')
        .select('id, name, slug, image_url, parent_id')
        .eq('store_id', storeData.id)
        .eq('is_active', true)
        .order('sort_order');
      
      const allCategories = categoriesData || [];
      const parentCategories = allCategories.filter(c => !c.parent_id);
      const categoriesWithChildren = parentCategories.map(parent => ({
        ...parent,
        children: allCategories.filter(c => c.parent_id === parent.id)
      }));
      setCategories(categoriesWithChildren);

      // Fetch products
      const { data: productsData } = await supabase
        .from('products')
        .select('id, name, slug, short_description, price, compare_at_price, images, is_featured, category_id')
        .eq('store_id', storeData.id)
        .eq('is_active', true)
        .order('is_featured', { ascending: false });

      const priceRules = await fetchPriceRules(storeData.id);
      
      const productsWithPrices = (productsData || []).map(p => {
        const appliedPrice = applyPriceRule(
          { id: p.id, price: p.price, compare_at_price: p.compare_at_price, category_id: p.category_id },
          priceRules
        );
        return { ...p, images: (p.images as string[]) || [], appliedPrice };
      });
      
      setProducts(productsWithPrices);
    } catch (error) {
      console.error('Error fetching store:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <PageLoader />;

  if (!store) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center max-w-md p-8">
          <StoreIcon className="mx-auto h-16 w-16 text-muted-foreground/30 mb-4" />
          <h1 className="text-2xl font-bold mb-2">Store Not Found</h1>
          <p className="text-muted-foreground mb-6">The store you're looking for doesn't exist.</p>
          <Button asChild><Link to="/">Go Home</Link></Button>
        </motion.div>
      </div>
    );
  }

  // Get page builder sections - support both old and new config formats
  const pageBuilderConfig = store.settings?.pageBuilderConfig;
  const storeThemeConfig = store.settings?.storeThemeConfig;
  
  // Prefer new storeThemeConfig, fallback to old pageBuilderConfig, then default sections
  const homepageSections: V2SectionConfig[] = storeThemeConfig?.pages?.homepage 
    ? convertToV2Sections(storeThemeConfig.pages.homepage)
    : (pageBuilderConfig?.pages?.homepage || getDefaultSections(store));

  return (
    <WishlistProvider storeId={store.id}>
      <V2StorefrontRenderer
        sections={homepageSections}
        storeData={{
          name: store.name,
          slug: store.slug,
          logoUrl: store.logo_url || undefined,
          navigation: [
            { label: 'Shop', href: `/store/${store.slug}/products` },
            { label: 'Categories', href: `/store/${store.slug}/categories` },
          ],
          categories: categories,
          products: products,
        }}
      />
    </WishlistProvider>
  );
}

// Helper to convert new SectionInstance format to V2SectionConfig format
function convertToV2Sections(sections: SectionInstance[]): V2SectionConfig[] {
  return sections
    .filter(s => s.enabled)
    .sort((a, b) => a.order - b.order)
    .map(section => ({
      id: section.id,
      type: mapSectionType(section.type),
      enabled: section.enabled,
      settings: section.settings,
      visibleOnDesktop: true,
      visibleOnMobile: true,
    }));
}

// Map new section types to V2 section types
function mapSectionType(type: string): any {
  const typeMap: Record<string, string> = {
    'hero-banner': 'v2-hero-carousel',
    'featured-products': 'v2-product-grid',
    'product-grid': 'v2-product-grid',
    'category-grid': 'v2-category-grid',
    'testimonials': 'v2-testimonials',
    'newsletter': 'v2-newsletter',
    'trust-badges': 'v2-trust-badges',
    'promo-banner': 'v2-promo-banner',
    'flash-deals': 'v2-flash-deals',
    'countdown-timer': 'v2-flash-deals',
  };
  return typeMap[type] || type;
}

// Default sections when no page builder config exists
function getDefaultSections(store: StoreData): V2SectionConfig[] {
  return [
    {
      id: 'header-default',
      type: 'v2-header',
      enabled: true,
      settings: {
        storeName: store.name,
        logo: store.logo_url,
        isSticky: true,
        showSearch: true,
        showWishlist: true,
      },
      visibleOnDesktop: true,
      visibleOnMobile: true,
    },
    {
      id: 'hero-default',
      type: 'v2-hero-fullscreen',
      enabled: true,
      settings: {
        title: `Welcome to ${store.name}`,
        subtitle: 'Discover Amazing Products',
        description: store.description || 'Shop our latest collection of premium products.',
        backgroundImage: store.banner_url || '',
        backgroundOverlay: 'dark',
        contentAlignment: 'center',
        height: 'large',
        primaryCtaText: 'Shop Now',
        primaryCtaLink: `/store/${store.slug}/products`,
      },
      visibleOnDesktop: true,
      visibleOnMobile: true,
    },
    {
      id: 'products-default',
      type: 'v2-product-grid',
      enabled: true,
      settings: {
        title: 'Featured Products',
        columns: 4,
        limit: 8,
        productSource: 'featured',
      },
      visibleOnDesktop: true,
      visibleOnMobile: true,
    },
    {
      id: 'categories-default',
      type: 'v2-category-grid',
      enabled: true,
      settings: {
        title: 'Shop by Category',
        subtitle: 'Explore our collections',
        columns: 4,
        layout: 'square',
        overlayStyle: 'gradient',
      },
      visibleOnDesktop: true,
      visibleOnMobile: true,
    },
    {
      id: 'newsletter-default',
      type: 'v2-newsletter',
      enabled: true,
      settings: {
        title: 'Stay Updated',
        subtitle: 'Subscribe to our newsletter for exclusive offers and updates',
      },
      visibleOnDesktop: true,
      visibleOnMobile: true,
    },
    {
      id: 'footer-default',
      type: 'v2-footer',
      enabled: true,
      settings: {
        storeName: store.name,
      },
      visibleOnDesktop: true,
      visibleOnMobile: true,
    },
  ];
}
