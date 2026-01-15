// Unified Storefront Shell - Consistent layout wrapper for all storefront pages
// Provides header, footer, breadcrumbs, and common UI elements

import { ReactNode, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { WishlistProvider } from '@/hooks/useWishlist';
import { MerchantThemeConfig } from '@/lib/themeConfig';
import { ThemeBuilderConfig } from '@/lib/themeBuilder';
import { ThemeConfig } from '@/lib/themes';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

// Components
import { PremiumHeader } from './sections/PremiumHeader';
import { PremiumFooter } from './sections/PremiumFooter';
import { Breadcrumbs, BreadcrumbItem } from './Breadcrumbs';
import { CartDrawer } from './CartDrawer';
import { WishlistDrawer } from './WishlistDrawer';
import { MegaMenuDrawer } from './MegaMenuDrawer';
import { SearchWithSuggestions } from './SearchWithSuggestions';
import { CustomerAuth } from './CustomerAuth';
import { WhatsAppSupport } from './WhatsAppSupport';
import { PromoBannerCarousel } from './sections/PromoBannerCarousel';

interface Category {
  id: string;
  name: string;
  slug: string;
  image_url?: string | null;
  children?: Category[];
}

interface StoreData {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  logo_url?: string | null;
  banner_url?: string | null;
  theme: string;
  settings?: {
    contactInfo?: {
      email?: string;
      phone?: string;
      whatsapp?: string;
      address?: string;
    };
    socialLinks?: {
      facebook?: string;
      twitter?: string;
      instagram?: string;
      youtube?: string;
      linkedin?: string;
    };
    whatsappWidget?: {
      enabled?: boolean;
      position?: 'bottom-right' | 'bottom-left';
      buttonColor?: string;
      welcomeMessage?: string;
      responseTime?: string;
      headerTitle?: string;
    };
  } | null;
}

interface StorefrontShellProps {
  store: StoreData;
  categories: Category[];
  promoBanners?: any[];
  themeConfig?: MerchantThemeConfig;
  themeBuilderConfig?: ThemeBuilderConfig;
  legacyTheme?: ThemeConfig;
  breadcrumbs?: BreadcrumbItem[];
  showBreadcrumbs?: boolean;
  showPromoBanners?: boolean;
  showWhatsApp?: boolean;
  pageTitle?: string;
  pageSubtitle?: string;
  children: ReactNode;
  className?: string;
}

export function StorefrontShell({
  store,
  categories,
  promoBanners = [],
  themeConfig,
  themeBuilderConfig,
  legacyTheme,
  breadcrumbs = [],
  showBreadcrumbs = true,
  showPromoBanners = true,
  showWhatsApp = true,
  pageTitle,
  pageSubtitle,
  children,
  className,
}: StorefrontShellProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cartItems, addToCart, updateQuantity, removeFromCart } = useCart();
  
  // Drawer states
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [wishlistDrawerOpen, setWishlistDrawerOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <WishlistProvider storeId={store.id}>
      <motion.div 
        className="min-h-screen bg-background flex flex-col"
        style={{ fontFamily: 'var(--font-body)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        {/* Header */}
        <PremiumHeader
          store={store}
          categories={categories}
          cartCount={cartCount}
          themeConfig={themeConfig}
          legacyTheme={legacyTheme}
          onCartClick={() => setCartDrawerOpen(true)}
          onWishlistClick={() => setWishlistDrawerOpen(true)}
          onSearchClick={() => setSearchOpen(true)}
          onMenuClick={() => setMegaMenuOpen(true)}
          onAccountClick={() => user ? navigate(`/store/${store.slug}/account`) : setAuthDialogOpen(true)}
        />

        {/* Promo Banner Carousel */}
        {showPromoBanners && promoBanners.length > 0 && (
          <PromoBannerCarousel banners={promoBanners} storeSlug={store.slug} />
        )}

        {/* Breadcrumbs */}
        {showBreadcrumbs && breadcrumbs.length > 0 && (
          <Breadcrumbs 
            items={breadcrumbs} 
            storeSlug={store.slug}
            variant="default"
          />
        )}

        {/* Page Title Section */}
        {pageTitle && (
          <div className="border-b border-border/30 py-8 md:py-12 text-center">
            <div className="container mx-auto px-4">
              <h1 
                className="text-2xl md:text-4xl font-light tracking-tight"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {pageTitle}
              </h1>
              {pageSubtitle && (
                <p className="mt-2 text-muted-foreground text-sm md:text-base">
                  {pageSubtitle}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className={`flex-1 ${className || ''}`}>
          {children}
        </main>

        {/* Footer */}
        <PremiumFooter store={store} themeConfig={themeConfig} />

        {/* Dialogs & Drawers */}
        <Dialog open={authDialogOpen} onOpenChange={setAuthDialogOpen}>
          <DialogContent className="p-0 border-0 bg-transparent shadow-none max-w-md">
            <CustomerAuth 
              storeSlug={store.slug} 
              storeId={store.id} 
              storeName={store.name} 
              onSuccess={() => setAuthDialogOpen(false)} 
              onClose={() => setAuthDialogOpen(false)} 
            />
          </DialogContent>
        </Dialog>

        <CartDrawer
          open={cartDrawerOpen}
          onOpenChange={setCartDrawerOpen}
          items={cartItems.map(item => ({ 
            id: item.id, 
            name: item.name, 
            price: item.price, 
            quantity: item.quantity, 
            image: item.image 
          }))}
          onUpdateQuantity={(id, qty) => updateQuantity(id, qty)}
          onRemoveItem={(id) => removeFromCart(id)}
          storeSlug={store.slug}
          onCheckout={() => { 
            setCartDrawerOpen(false); 
            navigate(`/store/${store.slug}/checkout`); 
          }}
        />

        <WishlistDrawer
          open={wishlistDrawerOpen}
          onOpenChange={setWishlistDrawerOpen}
          storeSlug={store.slug}
          storeId={store.id}
          onAddToCart={(product) => { 
            addToCart({ 
              id: product.id, 
              name: product.name, 
              price: product.price, 
              image: product.image || '' 
            }); 
          }}
        />

        <MegaMenuDrawer
          open={megaMenuOpen}
          onOpenChange={setMegaMenuOpen}
          categories={categories}
          storeSlug={store.slug}
          theme={legacyTheme}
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
              <SearchWithSuggestions 
                storeSlug={store.slug} 
                storeId={store.id} 
                fullScreen 
                onClose={() => setSearchOpen(false)} 
              />
            </div>
          </div>
        )}

        {/* WhatsApp Support */}
        {showWhatsApp && store?.settings?.contactInfo?.whatsapp && (
          <WhatsAppSupport 
            whatsappNumber={store.settings.contactInfo.whatsapp}
            storeName={store.name}
            defaultMessage={`Hello! I have a question about ${store.name}.`}
            widgetSettings={store.settings?.whatsappWidget}
          />
        )}
      </motion.div>
    </WishlistProvider>
  );
}

export default StorefrontShell;
