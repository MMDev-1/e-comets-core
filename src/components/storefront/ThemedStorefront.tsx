import { useState, useEffect } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Store as StoreIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { useCart } from '@/hooks/useCart';
import { WishlistProvider } from '@/hooks/useWishlist';
import { 
  allProductionThemes,
  getThemeById,
  getDefaultThemeForCategory,
  mapBusinessTypeToCategory,
} from '@/lib/themes/index';
import { applyProductionTheme } from '@/lib/themes/applyTheme';
import type { ThemeCategoryId } from '@/lib/themes/types';
import { fetchPriceRules, applyPriceRule, AppliedPrice } from '@/lib/priceRules';
import { applyMerchantTheme } from '@/lib/themeConfig';
import { ThemeBuilderConfig, applyThemeStyles, removeStorefrontThemeStyles } from '@/lib/themeBuilder';
import { motion } from 'framer-motion';
import { PageLoader } from './PageTransitions';
import { V2StorefrontRenderer } from './v2/V2StorefrontRenderer';
import { V2SectionConfig } from './v2/registry';
import { SectionInstance, StoreThemeConfig, BusinessType } from '@/lib/business-types/types';
import { getHomepageSections as getThemeHomepageSections } from '@/lib/themes/utils';

interface StoreData {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  theme: string;
  logo_url: string | null;
  banner_url: string | null;
  primary_color: string;
  settings: {
    selectedThemeId?: string;
    pageBuilderConfig?: { pages: Record<string, V2SectionConfig[]>; updatedAt?: string };
    storeThemeConfig?: StoreThemeConfig;
    themeBuilderConfig?: ThemeBuilderConfig & { pages?: Record<string, any[]> };
    themeConfig?: any;
    pageLayout?: { sections: any[] };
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
  const location = useLocation();
  const [store, setStore] = useState<StoreData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    if (storeSlug) fetchStore();
    return () => {
      removeStorefrontThemeStyles();
    };
    // Re-fetch when preview_theme changes (Theme Preview iframe)
  }, [storeSlug, location.search]);

  async function fetchStore() {
    try {
      const { data: storeData, error: storeError } = await supabase
        .from('stores')
        .select('id, name, slug, description, theme, logo_url, banner_url, primary_color, settings')
        .eq('slug', storeSlug)
        .eq('is_active', true)
        .maybeSingle();

      if (storeError || !storeData) {
        setLoading(false);
        return;
      }

      setStore(storeData as StoreData);

      const urlParams = new URLSearchParams(location.search);
      const previewThemeId = urlParams.get('preview_theme') || undefined;

      // Apply theme styles based on configuration priority
      const settings = storeData.settings as any;
      const selectedThemeId = previewThemeId ?? settings?.selectedThemeId;
      const storeThemeConfig = settings?.storeThemeConfig;
      const themeBuilderConfig = settings?.themeBuilderConfig;
      const merchantThemeConfig = settings?.themeConfig;

      // Priority 0: preview_theme query param (Theme Preview iframe)
      if (previewThemeId) {
        const productionTheme = getThemeById(previewThemeId);
        if (productionTheme) {
          applyProductionTheme(productionTheme);
        }
      }
      // Priority 1: Selected production theme ID
      else if (selectedThemeId) {
        const productionTheme = getThemeById(selectedThemeId);
        if (productionTheme) {
          applyProductionTheme(productionTheme);
        }
      }
      // Priority 2: Business type from storeThemeConfig
      else if (storeThemeConfig?.businessType) {
        const categoryId = mapBusinessTypeToCategory(storeThemeConfig.businessType);
        const defaultTheme = getDefaultThemeForCategory(categoryId);
        if (defaultTheme) {
          applyProductionTheme(defaultTheme);
        }
      }
      // Priority 3: Full themeBuilderConfig (legacy)
      else if (themeBuilderConfig) {
        applyThemeStyles(themeBuilderConfig);
      }
      // Priority 4: Legacy merchantThemeConfig
      else if (merchantThemeConfig) {
        applyMerchantTheme(merchantThemeConfig, false);
      }
      // Priority 5: Default theme based on store.theme field
      else if (storeData.theme) {
        const productionTheme =
          getThemeById(storeData.theme) || getDefaultThemeForCategory(mapBusinessTypeToCategory(storeData.theme));
        if (productionTheme) {
          applyProductionTheme(productionTheme);
        }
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

  // Check if we're in theme preview mode
  const urlParams = new URLSearchParams(location.search);
  const previewThemeId = urlParams.get('preview_theme');

  // Get page sections from multiple possible sources (priority order)
  // In preview mode, use the theme's pre-built sections with demo data
  const homepageSections = previewThemeId 
    ? getPreviewThemeSections(previewThemeId)
    : getHomepageSections(store);

  return (
    <WishlistProvider storeId={store.id}>
      <V2StorefrontRenderer
        sections={homepageSections}
        storeData={{
          name: previewThemeId ? 'Preview Store' : store.name,
          slug: store.slug,
          logoUrl: store.logo_url || undefined,
          navigation: [
            { label: 'Shop', href: `/store/${store.slug}/products` },
            { label: 'Categories', href: `/store/${store.slug}/categories` },
          ],
          // In preview mode, don't pass store data so sections use their demo data
          categories: previewThemeId ? [] : categories,
          products: previewThemeId ? [] : products,
        }}
      />
    </WishlistProvider>
  );
}

// Get theme sections for preview mode - converts theme layout to V2 sections
function getPreviewThemeSections(themeId: string): V2SectionConfig[] {
  const themeSections = getThemeHomepageSections(themeId);
  
  // Convert theme SectionConfig to V2SectionConfig format
  return themeSections.map(section => ({
    id: section.id,
    type: mapSectionType(section.type),
    enabled: section.enabled,
    settings: section.settings,
    visibleOnDesktop: true,
    visibleOnMobile: true,
  }));
}

// Get homepage sections from various config sources
function getHomepageSections(store: StoreData): V2SectionConfig[] {
  const settings = store.settings;
  
  // Priority 1: New storeThemeConfig from new PageBuilder
  if (settings?.storeThemeConfig?.pages?.homepage?.length) {
    return convertToV2Sections(settings.storeThemeConfig.pages.homepage);
  }
  
  // Priority 2: Old pageBuilderConfig (V2 sections format)
  if (settings?.pageBuilderConfig?.pages?.homepage?.length) {
    return settings.pageBuilderConfig.pages.homepage;
  }
  
  // Priority 3: themeBuilderConfig.pages.homepage sections
  if (settings?.themeBuilderConfig?.pages?.homepage?.sections?.length) {
    return convertThemeBuilderSections(settings.themeBuilderConfig.pages.homepage.sections);
  }
  
  // Priority 4: pageLayout sections (older format)
  if (settings?.pageLayout?.sections?.length) {
    return convertPageLayoutSections(settings.pageLayout.sections);
  }
  
  // Priority 5: Generate default sections based on store theme (business type)
  return getDefaultSectionsForTheme(store);
}

// Convert SectionInstance format to V2SectionConfig format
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

// Convert themeBuilderConfig.pages.homepage.sections format
function convertThemeBuilderSections(sections: any[]): V2SectionConfig[] {
  return sections
    .filter(s => s.enabled !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map(section => ({
      id: section.id,
      type: mapSectionType(section.type),
      enabled: section.enabled !== false,
      settings: section.settings || {},
      visibleOnDesktop: section.visibleOnDesktop !== false,
      visibleOnMobile: section.visibleOnMobile !== false,
    }));
}

// Convert pageLayout.sections format (oldest format)
function convertPageLayoutSections(sections: any[]): V2SectionConfig[] {
  return sections
    .filter(s => s.enabled !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map(section => ({
      id: section.id,
      type: mapSectionType(section.type),
      enabled: section.enabled !== false,
      settings: section.settings || {},
      visibleOnDesktop: true,
      visibleOnMobile: true,
    }));
}

// Map various section type names to V2 section types
function mapSectionType(type: string): any {
  const typeMap: Record<string, string> = {
    // Hero variants
    'hero': 'v2-hero-carousel',
    'hero-banner': 'v2-hero-carousel',
    'hero-carousel': 'v2-hero-carousel',
    'hero-fullscreen': 'v2-hero-fullscreen',
    'hero-split': 'v2-hero-split',
    'hero-video': 'v2-hero-fullscreen',
    // Products
    'featured-products': 'v2-product-grid',
    'product-grid': 'v2-product-grid',
    'product-carousel': 'v2-product-carousel',
    'flash-deals': 'v2-flash-deals',
    'new-arrivals': 'v2-product-grid',
    'bestsellers': 'v2-product-grid',
    // Categories
    'category-grid': 'v2-category-grid',
    'category-carousel': 'v2-category-carousel',
    'category-banner': 'v2-category-grid',
    // Social proof
    'testimonials': 'v2-testimonials',
    'instagram-feed': 'v2-image-gallery',
    'reviews-carousel': 'v2-testimonials',
    'brand-logos': 'v2-trust-badges',
    // Content
    'newsletter': 'v2-newsletter',
    'promo-banner': 'v2-promo-banner',
    'promo-banners-grid': 'v2-promo-banner',
    'trust-badges': 'v2-trust-badges',
    'video-embed': 'v2-video-embed',
    'rich-text': 'v2-text-block',
    'marquee-banner': 'v2-top-bar',
    'countdown-timer': 'v2-flash-deals',
    'sale-banner': 'v2-promo-banner',
    'image-gallery': 'v2-image-gallery',
    'blog-posts': 'v2-text-block',
    // Business-specific sections - map to closest V2 equivalents
    'lookbook': 'v2-image-gallery',
    'style-guide': 'v2-text-block',
    'size-guide': 'v2-text-block',
    'outfit-builder': 'v2-product-grid',
    'before-after': 'v2-image-gallery',
    'ingredient-spotlight': 'v2-text-block',
    'routine-builder': 'v2-product-grid',
    'shade-finder': 'v2-product-grid',
    'spec-comparison': 'v2-text-block',
    'tech-specs': 'v2-text-block',
    'compatibility-checker': 'v2-product-grid',
    'menu-showcase': 'v2-product-grid',
    'reservation-cta': 'v2-promo-banner',
    'chef-pick': 'v2-product-grid',
    'materials-story': 'v2-text-block',
    'craftsmanship': 'v2-image-gallery',
    'gift-finder': 'v2-product-grid',
    'room-visualizer': 'v2-image-gallery',
    'collection-by-room': 'v2-category-grid',
    'sustainability': 'v2-text-block',
    'age-filter': 'v2-category-grid',
    'safety-badges': 'v2-trust-badges',
    'gift-guide': 'v2-product-grid',
    // Header/Footer
    'header': 'v2-header',
    'footer': 'v2-footer',
    'announcement-bar': 'v2-top-bar',
  };
  
  // If already has v2- prefix, return as-is
  if (type.startsWith('v2-')) {
    return type;
  }
  
  return typeMap[type] || `v2-${type}`;
}

// Get default sections based on store theme (business type)
function getDefaultSectionsForTheme(store: StoreData): V2SectionConfig[] {
  const theme = store.theme as string;
  
  // Map store theme to business type sections
  const themeSections: Record<string, V2SectionConfig[]> = {
    cosmetics: [
      createSection('v2-header', { storeName: store.name, logo: store.logo_url }),
      createSection('v2-hero-carousel', { 
        title: `Welcome to ${store.name}`,
        subtitle: 'Discover Beauty',
        slides: [{ image: store.banner_url || '', title: 'New Collection', subtitle: 'Shop Now' }]
      }),
      createSection('v2-category-grid', { title: 'Shop by Category', columns: 4 }),
      createSection('v2-product-grid', { title: 'Bestsellers', columns: 4, limit: 8 }),
      createSection('v2-testimonials', { title: 'What Our Customers Say' }),
      createSection('v2-newsletter', { title: 'Stay Updated', subtitle: 'Subscribe for exclusive offers' }),
      createSection('v2-footer', { storeName: store.name }),
    ],
    electronics: [
      createSection('v2-header', { storeName: store.name, logo: store.logo_url }),
      createSection('v2-hero-carousel', { 
        title: 'Tech for Tomorrow',
        subtitle: 'Latest Electronics',
        slides: [{ image: store.banner_url || '', title: 'New Arrivals', subtitle: 'Shop Now' }]
      }),
      createSection('v2-category-grid', { title: 'Shop by Category', columns: 4 }),
      createSection('v2-flash-deals', { title: 'Flash Deals', subtitle: 'Limited Time Offers' }),
      createSection('v2-product-grid', { title: 'Featured Products', columns: 4, limit: 12 }),
      createSection('v2-trust-badges', {}),
      createSection('v2-newsletter', { title: 'Stay Connected', subtitle: 'Get the latest tech updates' }),
      createSection('v2-footer', { storeName: store.name }),
    ],
    fashion: [
      createSection('v2-header', { storeName: store.name, logo: store.logo_url }),
      createSection('v2-hero-fullscreen', { 
        title: `${store.name}`,
        subtitle: 'New Season Collection',
        backgroundImage: store.banner_url || '',
      }),
      createSection('v2-category-grid', { title: 'Shop by Style', columns: 4 }),
      createSection('v2-featured-collection', { title: 'Trending Now' }),
      createSection('v2-product-grid', { title: 'New Arrivals', columns: 4, limit: 8 }),
      createSection('v2-testimonials', { title: 'Style Stories' }),
      createSection('v2-newsletter', { title: 'Join Our Community' }),
      createSection('v2-footer', { storeName: store.name }),
    ],
    food: [
      createSection('v2-header', { storeName: store.name, logo: store.logo_url }),
      createSection('v2-hero-carousel', { 
        title: 'Fresh & Delicious',
        subtitle: store.description || 'Quality ingredients for your kitchen',
      }),
      createSection('v2-category-grid', { title: 'Browse Menu', columns: 3 }),
      createSection('v2-product-grid', { title: 'Popular Items', columns: 4, limit: 8 }),
      createSection('v2-testimonials', { title: 'Customer Reviews' }),
      createSection('v2-newsletter', { title: 'Get Recipes & Offers' }),
      createSection('v2-footer', { storeName: store.name }),
    ],
    home: [
      createSection('v2-header', { storeName: store.name, logo: store.logo_url }),
      createSection('v2-hero-split', { 
        title: 'Make It Home',
        subtitle: 'Quality furniture & decor',
      }),
      createSection('v2-category-grid', { title: 'Shop by Room', columns: 4 }),
      createSection('v2-product-grid', { title: 'Bestsellers', columns: 4, limit: 8 }),
      createSection('v2-testimonials', { title: 'Happy Homes' }),
      createSection('v2-newsletter', { title: 'Design Inspiration' }),
      createSection('v2-footer', { storeName: store.name }),
    ],
    health: [
      createSection('v2-header', { storeName: store.name, logo: store.logo_url }),
      createSection('v2-hero-carousel', { 
        title: 'Your Wellness Journey',
        subtitle: 'Premium health products',
      }),
      createSection('v2-category-grid', { title: 'Shop by Category', columns: 4 }),
      createSection('v2-product-grid', { title: 'Featured Products', columns: 4, limit: 8 }),
      createSection('v2-trust-badges', {}),
      createSection('v2-testimonials', { title: 'Success Stories' }),
      createSection('v2-newsletter', { title: 'Health Tips & Offers' }),
      createSection('v2-footer', { storeName: store.name }),
    ],
    toys: [
      createSection('v2-header', { storeName: store.name, logo: store.logo_url }),
      createSection('v2-hero-carousel', { 
        title: 'Playtime Starts Here!',
        subtitle: 'Fun for all ages',
      }),
      createSection('v2-category-grid', { title: 'Shop by Age', columns: 4 }),
      createSection('v2-product-grid', { title: 'Bestsellers', columns: 4, limit: 8 }),
      createSection('v2-trust-badges', {}),
      createSection('v2-testimonials', { title: 'Happy Parents' }),
      createSection('v2-newsletter', { title: 'Toy News & Deals' }),
      createSection('v2-footer', { storeName: store.name }),
    ],
  };
  
  // Return theme-specific sections or generic default
  return themeSections[theme] || getGenericDefaultSections(store);
}

// Helper to create a section config
function createSection(type: string, settings: Record<string, any>): V2SectionConfig {
  return {
    id: `${type}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    type: type as any,
    enabled: true,
    settings,
    visibleOnDesktop: true,
    visibleOnMobile: true,
  };
}

// Generic default sections when no theme matches
function getGenericDefaultSections(store: StoreData): V2SectionConfig[] {
  return [
    createSection('v2-header', { storeName: store.name, logo: store.logo_url, isSticky: true, showSearch: true, showWishlist: true }),
    createSection('v2-hero-fullscreen', {
      title: `Welcome to ${store.name}`,
      subtitle: 'Discover Amazing Products',
      description: store.description || 'Shop our latest collection.',
      backgroundImage: store.banner_url || '',
      backgroundOverlay: 'dark',
      contentAlignment: 'center',
      height: 'large',
      primaryCtaText: 'Shop Now',
      primaryCtaLink: `/store/${store.slug}/products`,
    }),
    createSection('v2-product-grid', { title: 'Featured Products', columns: 4, limit: 8, productSource: 'featured' }),
    createSection('v2-category-grid', { title: 'Shop by Category', subtitle: 'Explore our collections', columns: 4, layout: 'square', overlayStyle: 'gradient' }),
    createSection('v2-newsletter', { title: 'Stay Updated', subtitle: 'Subscribe to our newsletter for exclusive offers and updates' }),
    createSection('v2-footer', { storeName: store.name }),
  ];
}
