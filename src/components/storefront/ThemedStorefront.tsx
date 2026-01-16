import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Store as StoreIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { DomainRedirectHandler } from './DomainRedirectHandler';
import { WishlistProvider, useWishlist } from '@/hooks/useWishlist';
import { ThemeId, applyThemeToDocument, getThemeConfig } from '@/lib/themes';
import { getDefaultBanner, getThemeDefaults } from '@/lib/themeBanners';
import { PageSection } from '@/lib/pageBuilder';
import { fetchPriceRules, applyPriceRule, AppliedPrice } from '@/lib/priceRules';
import { MerchantThemeConfig, applyMerchantTheme, getDefaultMerchantThemeConfig } from '@/lib/themeConfig';
import { ThemeBuilderConfig, SectionConfig, applyThemeStyles, removeStorefrontThemeStyles, BusinessTheme } from '@/lib/themeBuilder';
import { convertToMerchantThemeConfig } from '@/hooks/useThemeBuilderConfig';
import { motion, AnimatePresence } from 'framer-motion';
import { CustomerAuth } from './CustomerAuth';
import { AnimatedSection, PageLoader } from './PageTransitions';
import { StorefrontLayout, SectionContainer, SectionTitle, ProductGrid, CategoryGrid } from './StorefrontLayout';
// Drawer components
import { CartDrawer } from './CartDrawer';
import { WishlistDrawer } from './WishlistDrawer';
import { SearchWithSuggestions } from './SearchWithSuggestions';
import { MegaMenuDrawer } from './MegaMenuDrawer';
// Premium Section components
import { PremiumHeader } from './sections/PremiumHeader';
import { PremiumHeroSection } from './sections/PremiumHeroSection';
import { PremiumProductCard } from './sections/PremiumProductCard';
import { PremiumProductGrid } from './sections/PremiumProductGrid';
import { PremiumCategorySection } from './sections/PremiumCategorySection';
import { PremiumFooter } from './sections/PremiumFooter';
// Legacy Section components (fallback)
import { TopUtilityBar } from './sections/TopUtilityBar';
import { ModernHeader } from './sections/ModernHeader';
import { ModernHeroSection } from './sections/ModernHeroSection';
import { ModernCategorySection } from './sections/ModernCategorySection';
import { ModernProductGrid } from './sections/ModernProductGrid';
import { AysumInfoBar } from './sections/AysumInfoBar';
import { FooterSection } from './sections/FooterSection';
import { NewsletterSection } from './sections/NewsletterSection';
import { TestimonialsSection } from './sections/TestimonialsSection';
import { PromoBannerCarousel } from './sections/PromoBannerCarousel';
import { TrustBadgesSection } from './sections/TrustBadgesSection';
import { PromoBanner } from './sections/PromoBanner';
import { VideoEmbed } from './sections/VideoEmbed';
import { CountdownTimer } from './sections/CountdownTimer';
import { CustomHtml } from './sections/CustomHtml';
import { ImageGallery } from './sections/ImageGallery';
import { WhatsAppSupport } from './WhatsAppSupport';
import { PortoFlashDeals } from './sections/PortoFlashDeals';
import { PortoMarqueeBanner } from './sections/PortoMarqueeBanner';
import { PortoPromoBanners } from './sections/PortoPromoBanners';
import { PortoInstagramFeed } from './sections/PortoInstagramFeed';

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
    pageLayout?: { sections: PageSection[]; lastUpdated?: string };
    contactInfo?: { email?: string; phone?: string; whatsapp?: string; address?: string };
    socialLinks?: { facebook?: string; twitter?: string; instagram?: string; youtube?: string; linkedin?: string };
    themeConfig?: MerchantThemeConfig;
    whatsappWidget?: { enabled?: boolean; position?: 'bottom-right' | 'bottom-left'; buttonColor?: string; welcomeMessage?: string; responseTime?: string; headerTitle?: string };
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
  labels?: {
    id: string;
    name: string;
    color: string;
    background_color: string;
    label_type: 'color' | 'image';
    image_url: string | null;
  }[];
}

interface Category {
  id: string;
  name: string;
  slug: string;
  image_url?: string | null;
  parent_id?: string | null;
  icon?: string | null;
  show_in_mega_menu?: boolean;
  wallpaper_url?: string | null;
  children?: Category[];
}

export default function ThemedStorefront() {
  const { storeSlug } = useParams();
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [store, setStore] = useState<StoreData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [promoBanners, setPromoBanners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const { cartItems, addToCart, updateQuantity, removeFromCart } = useCart();
  
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [wishlistDrawerOpen, setWishlistDrawerOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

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

      if (storeError) { console.error('Error fetching store:', storeError); setLoading(false); return; }
      if (!storeData) { setLoading(false); return; }

      setStore(storeData as StoreData);
      
      // Apply Theme Builder config if available, otherwise fall back to merchant theme or legacy theme
      const themeBuilderConfig = (storeData.settings as any)?.themeBuilderConfig as ThemeBuilderConfig | undefined;
      const merchantThemeConfig = (storeData.settings as any)?.themeConfig;
      
      if (themeBuilderConfig) {
        applyThemeStyles(themeBuilderConfig);
      } else if (merchantThemeConfig) {
        applyMerchantTheme(merchantThemeConfig, false);
      } else {
        applyThemeToDocument(storeData.theme as ThemeId, false);
      }

      const { data: categoriesData } = await supabase
        .from('categories')
        .select('id, name, slug, image_url, parent_id, icon, show_in_mega_menu, wallpaper_url')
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

      const { data: productsData } = await supabase
        .from('products')
        .select('id, name, slug, short_description, price, compare_at_price, images, is_featured, category_id')
        .eq('store_id', storeData.id)
        .eq('is_active', true)
        .order('is_featured', { ascending: false });

      const { data: bannersData } = await supabase
        .from('promo_banners')
        .select('*')
        .eq('store_id', storeData.id)
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      setPromoBanners(bannersData || []);

      const priceRules = await fetchPriceRules(storeData.id);
      
      // Fetch product labels
      const { data: labelsData } = await supabase
        .from('product_labels')
        .select('id, name, color, background_color, label_type, image_url')
        .eq('store_id', storeData.id)
        .eq('is_active', true);
      
      const { data: labelAssignments } = await supabase
        .from('product_label_assignments')
        .select('product_id, label_id');
      
      const labelMap = new Map<string, typeof labelsData>();
      if (labelsData && labelAssignments) {
        labelAssignments.forEach(assignment => {
          const label = labelsData.find(l => l.id === assignment.label_id);
          if (label) {
            const existing = labelMap.get(assignment.product_id) || [];
            labelMap.set(assignment.product_id, [...existing, label]);
          }
        });
      }
      
      const productsWithPrices = (productsData || []).map(p => {
        const appliedPrice = applyPriceRule(
          { id: p.id, price: p.price, compare_at_price: p.compare_at_price, category_id: p.category_id },
          priceRules
        );
        return { 
          ...p, 
          images: (p.images as string[]) || [], 
          appliedPrice,
          labels: (labelMap.get(p.id) || []).map(l => ({
            ...l,
            label_type: l.label_type as 'color' | 'image'
          }))
        };
      });
      
      setProducts(productsWithPrices);
    } catch (error) {
      console.error('Error in fetchStore:', error);
    } finally {
      setLoading(false);
    }
  }

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || p.category_id === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const featuredProducts = filteredProducts.filter(p => p.is_featured).slice(0, 8);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  
  // Get theme builder config, merchant theme config, or use default
  const themeBuilderConfig = (store?.settings as any)?.themeBuilderConfig as ThemeBuilderConfig | undefined;
  const merchantThemeConfig: MerchantThemeConfig = themeBuilderConfig 
    ? convertToMerchantThemeConfig(themeBuilderConfig)
    : (store?.settings as any)?.themeConfig || getDefaultMerchantThemeConfig('blakely');
  const legacyThemeConfig = store ? getThemeConfig(store.theme) : getThemeConfig('fashion');
  const themeDefaults = store ? getThemeDefaults(store.theme) : getThemeDefaults('fashion');

  const getSectionAnimation = (section: PageSection): 'fade-up' | 'fade-in' | 'slide-left' | 'slide-right' | 'scale' | 'none' => {
    const animation = section.settings?.animation as string;
    if (animation && ['fade-up', 'fade-in', 'slide-left', 'slide-right', 'scale', 'none'].includes(animation)) {
      return animation as any;
    }
    return 'fade-up';
  };

  const getPageSections = (): PageSection[] => {
    // First try Theme Builder sections
    const themeBuilderSections = themeBuilderConfig?.pages?.homepage?.sections;
    if (themeBuilderSections && themeBuilderSections.length > 0) {
      return themeBuilderSections
        .filter(s => s.enabled)
        .sort((a, b) => a.order - b.order)
        .map(s => ({
          id: s.id,
          type: s.type as PageSection['type'],
          enabled: s.enabled,
          settings: s.settings as unknown as PageSection['settings'],
          order: s.order,
        }));
    }
    
    // Fall back to legacy page layout
    if (store?.settings?.pageLayout?.sections && store.settings.pageLayout.sections.length > 0) {
      return store.settings.pageLayout.sections.filter(s => s.enabled).sort((a, b) => a.order - b.order);
    }
    return [{ id: 'hero-default', type: 'hero', enabled: true, settings: {}, order: 0 }];
  };

  const renderSection = (section: PageSection) => {
    const settings = section.settings || {};
    
    switch (section.type) {
      case 'hero':
        const heroBanner = (settings.bannerUrl as string) || store?.banner_url || getDefaultBanner(store?.theme || 'fashion');
        return (
          <PremiumHeroSection
            key={section.id}
            defaultImage={heroBanner}
            storeName={store?.name || ''}
            storeSlug={store?.slug || ''}
            description={store?.description}
            themeConfig={merchantThemeConfig}
            title={settings.title as string}
            subtitle={settings.subtitle as string}
            ctaText={settings.ctaText as string}
            height={settings.height as string}
            overlayOpacity={(settings.overlayOpacity as number) || 50}
            textAlign={(settings.textAlign as 'left' | 'center' | 'right') || 'center'}
            showCta={(settings.showCta as boolean) !== false}
          />
        );
      
      case 'sub-banner':
      case 'info-bar':
        return <AysumInfoBar key={section.id} theme={legacyThemeConfig} items={settings.items as string[]} />;
      
      case 'featured-products':
        const featuredLimit = (settings.limit as number) || 12;
        const displayProducts = featuredProducts.length > 0 ? featuredProducts.slice(0, featuredLimit) : products.slice(0, featuredLimit);
        return (
          <PremiumProductGrid
            key={section.id}
            products={displayProducts}
            storeSlug={store?.slug || ''}
            storeId={store?.id || ''}
            onAddToCart={addToCart}
            themeConfig={merchantThemeConfig}
            title={(settings.title as string) || 'Featured Products'}
            subtitle="Curated for you"
            maxProducts={featuredLimit}
          />
        );
      
      case 'category-carousel':
      case 'category-grid':
        return categories.length > 0 ? (
          <PremiumCategorySection
            key={section.id}
            categories={categories}
            storeSlug={store?.slug || ''}
            onCategorySelect={setSelectedCategory}
            themeConfig={merchantThemeConfig}
            title={(settings.title as string) || 'Shop by Category'}
            subtitle="Browse Collection"
            layout={section.type === 'category-carousel' ? 'carousel' : 'grid'}
          />
        ) : null;
      
      case 'product-carousel':
      case 'product-grid':
        const gridLimit = (settings.limit as number) || 12;
        return (
          <PremiumProductGrid
            key={section.id}
            products={products.slice(0, gridLimit)}
            storeSlug={store?.slug || ''}
            storeId={store?.id || ''}
            onAddToCart={addToCart}
            themeConfig={merchantThemeConfig}
            title={(settings.title as string) || 'All Products'}
            subtitle="Our Collection"
            maxProducts={gridLimit}
          />
        );
      
      case 'promo-banner':
        return (
          <PromoBanner
            key={section.id}
            theme={legacyThemeConfig}
            headline={(settings.headline as string) || (settings.title as string)}
            subheadline={(settings.subheadline as string) || (settings.subtitle as string)}
            ctaText={settings.ctaText as string}
            bannerUrl={(settings.bannerUrl as string) || ''}
          />
        );
      
      case 'testimonials':
        return <TestimonialsSection key={section.id} theme={legacyThemeConfig} title={(settings.title as string) || 'What Customers Say'} />;
      
      case 'newsletter':
        return <NewsletterSection key={section.id} theme={legacyThemeConfig} storeName={store?.name || ''} title={(settings.title as string) || 'Stay Updated'} subtitle={(settings.subtitle as string) || 'Subscribe for exclusive offers'} buttonText={(settings.buttonText as string) || 'Subscribe'} />;
      
      case 'trust-badges':
        return <TrustBadgesSection key={section.id} theme={legacyThemeConfig} storeSettings={store?.settings as any} />;
      
      case 'video-embed':
        return <VideoEmbed key={section.id} theme={legacyThemeConfig} title={settings.title as string} videoUrl={settings.videoUrl as string} aspectRatio={settings.aspectRatio as string} autoPlay={settings.autoPlay as boolean} muted={settings.muted as boolean} />;
      
      case 'countdown-timer':
        return <CountdownTimer key={section.id} theme={legacyThemeConfig} title={settings.title as string} subtitle={settings.subtitle as string} endDate={settings.endDate as string} ctaText={settings.ctaText as string} ctaUrl={settings.ctaUrl as string} backgroundColor={settings.backgroundColor as string} textColor={settings.textColor as string} />;
      
      case 'custom-html':
        return <CustomHtml key={section.id} theme={legacyThemeConfig} htmlContent={settings.htmlContent as string} />;
      
      case 'image-gallery':
        return <ImageGallery key={section.id} theme={legacyThemeConfig} title={settings.title as string} images={settings.images as string[]} columns={settings.columns as number} aspectRatio={settings.aspectRatio as string} />;
      
      case 'flash-deals':
        return <PortoFlashDeals key={section.id} theme={legacyThemeConfig} storeSlug={store?.slug || ''} title={(settings.title as string) || 'Flash Deals'} subtitle={(settings.subtitle as string) || 'Limited-time offers — shop fast!'} endDate={settings.endDate as string} ctaText={settings.ctaText as string} />;
      
      case 'marquee-banner':
        return <PortoMarqueeBanner key={section.id} theme={legacyThemeConfig} text={settings.text as string} speed={settings.speed as number} />;
      
      case 'promo-banners-grid':
        return <PortoPromoBanners key={section.id} theme={legacyThemeConfig} storeSlug={store?.slug || ''} />;
      
      case 'instagram-feed':
        return <PortoInstagramFeed key={section.id} theme={legacyThemeConfig} title={(settings.title as string) || 'Our Instagram'} subtitle={(settings.subtitle as string) || 'Follow us for the latest updates'} username={settings.username as string} images={settings.images as string[]} />;
      
      default:
        return null;
    }
  };

  if (loading) return <PageLoader />;

  if (!store) {
    return (
      <motion.div className="min-h-screen flex flex-col items-center justify-center bg-background p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <StoreIcon className="h-16 w-16 text-muted-foreground mb-4" />
        <h1 className="text-2xl font-bold text-foreground mb-2">Store Not Found</h1>
        <Button asChild><Link to="/">Go Home</Link></Button>
      </motion.div>
    );
  }

  const pageSections = getPageSections();

  const renderAnimatedSection = (section: PageSection, index: number) => {
    const content = renderSection(section);
    if (!content) return null;
    if (section.type === 'hero') return content;
    return <AnimatedSection key={section.id} animation={getSectionAnimation(section)} delay={index * 0.1}>{content}</AnimatedSection>;
  };

  return (
    <DomainRedirectHandler storeSlug={storeSlug}>
      <WishlistProvider storeId={store.id}>
        <motion.div id="storefront-root" className="min-h-screen bg-background" style={{ fontFamily: 'var(--font-body)' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
        
        {/* Premium Header */}
        <PremiumHeader
          store={store}
          categories={categories}
          cartCount={cartCount}
          themeConfig={merchantThemeConfig}
          legacyTheme={legacyThemeConfig}
          onCartClick={() => setCartDrawerOpen(true)}
          onWishlistClick={() => setWishlistDrawerOpen(true)}
          onSearchClick={() => setSearchOpen(true)}
          onMenuClick={() => setMegaMenuOpen(true)}
          onAccountClick={() => user ? navigate(`/store/${store.slug}/account`) : setAuthDialogOpen(true)}
        />

        {/* Promo Banner Carousel */}
        <AnimatePresence>
          {promoBanners.length > 0 && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              <PromoBannerCarousel banners={promoBanners} storeSlug={store.slug} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dynamic Sections from Page Builder */}
        {pageSections.map((section, index) => renderAnimatedSection(section, index))}

        {/* Premium Footer */}
        <AnimatedSection animation="fade-up">
          <PremiumFooter store={store} themeConfig={merchantThemeConfig} />
        </AnimatedSection>

        {/* Auth Dialog */}
        <Dialog open={authDialogOpen} onOpenChange={setAuthDialogOpen}>
          <DialogContent className="p-0 border-0 bg-transparent shadow-none max-w-md">
            <CustomerAuth storeSlug={store.slug} storeId={store.id} storeName={store.name} onSuccess={() => setAuthDialogOpen(false)} onClose={() => setAuthDialogOpen(false)} />
          </DialogContent>
        </Dialog>

        {/* Cart Drawer */}
        <CartDrawer
          open={cartDrawerOpen}
          onOpenChange={setCartDrawerOpen}
          items={cartItems.map(item => ({ id: item.id, name: item.name, price: item.price, quantity: item.quantity, image: item.image }))}
          onUpdateQuantity={(id, qty) => updateQuantity(id, qty)}
          onRemoveItem={(id) => removeFromCart(id)}
          storeSlug={store.slug}
          onCheckout={() => { setCartDrawerOpen(false); navigate(`/store/${store.slug}/checkout`); }}
        />

        {/* Wishlist Drawer */}
        <WishlistDrawer
          open={wishlistDrawerOpen}
          onOpenChange={setWishlistDrawerOpen}
          storeSlug={store.slug}
          storeId={store.id}
          onAddToCart={(product) => { addToCart({ id: product.id, name: product.name, price: product.price, image: product.image || '' }); }}
        />

        {/* Mega Menu Drawer */}
        <MegaMenuDrawer
          open={megaMenuOpen}
          onOpenChange={setMegaMenuOpen}
          categories={categories}
          storeSlug={store.slug}
          theme={legacyThemeConfig}
        />

        {/* Search Overlay */}
        {searchOpen && (
          <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm">
            <div className="container mx-auto px-4 py-8">
              <div className="flex justify-end mb-4">
                <Button variant="ghost" size="icon" onClick={() => setSearchOpen(false)}>
                  <span className="sr-only">Close</span>✕
                </Button>
              </div>
              <SearchWithSuggestions storeSlug={store.slug} storeId={store.id} fullScreen onClose={() => setSearchOpen(false)} />
            </div>
          </div>
        )}

        {/* WhatsApp Support Button */}
        {store?.settings?.contactInfo?.whatsapp && (
          <WhatsAppSupport 
            whatsappNumber={store.settings.contactInfo.whatsapp}
            storeName={store.name}
            defaultMessage={`Hello! I have a question about ${store.name}.`}
            widgetSettings={store.settings?.whatsappWidget}
          />
        )}
        </motion.div>
      </WishlistProvider>
    </DomainRedirectHandler>
  );
}
