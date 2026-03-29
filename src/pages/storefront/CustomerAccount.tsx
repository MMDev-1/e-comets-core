// Theme-Aware Customer Account Page
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { isLaravelAuthEnabled } from '@/lib/laravelApi';
import { storefrontGetStore } from '@/lib/laravelStorefront';
import { ThemeProvider, applyTheme, getThemeOrDefault } from '@/themes';
import { ThemeId } from '@/themes/types';
import { ThemeAwareHeader } from '@/components/storefront/headers/ThemeAwareHeader';
import { ThemedFooter } from '@/components/storefront/common/ThemedFooter';
import { CartDrawer } from '@/components/storefront/common/CartDrawer';
import { MegaMenu } from '@/components/storefront/common/MegaMenu';
import { CartProvider, useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { useHeaderCategories } from '@/components/storefront/headers/useHeaderCategories';
import { Button } from '@/components/ui/button';
import { Loader2, User, Package, Heart, MapPin, LogOut, Settings, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

// Account components
import { 
  ThemedAccountContainer, 
  ThemedAccountCard, 
  ThemedTabs,
  getAccountConfig 
} from '@/components/storefront/account/ThemedAccountLayout';
import { StorefrontAuth } from '@/components/storefront/account/StorefrontAuth';
import { OrderHistory } from '@/components/storefront/account/OrderHistory';
import { AddressBook } from '@/components/storefront/account/AddressBook';

function CustomerAccountContent() {
  const { storeSlug } = useParams();
  const { user, signOut } = useAuth();
  const [store, setStore] = useState<any>(null);
  const [customer, setCustomer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [cartOpen, setCartOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('orders');
  const { cartItems } = useCart();

  const themeId: ThemeId = ((store?.settings as any)?.themeId as ThemeId) || 'fashion';
  const { categories } = useHeaderCategories(store?.id, themeId);
  const config = getAccountConfig(themeId);

  useEffect(() => {
    if (storeSlug) loadStore();
  }, [storeSlug]);

  useEffect(() => {
    if (store) {
      applyTheme(getThemeOrDefault(themeId));
    }
  }, [store, themeId]);

  useEffect(() => {
    if (store && user) {
      loadCustomer();
    }
  }, [store, user]);

  async function loadStore() {
    if (isLaravelAuthEnabled()) {
      try {
        const s = await storefrontGetStore(storeSlug!);
        setStore({ id: s.id, name: s.name, slug: s.slug, logo_url: s.logo_url, settings: s.settings ?? {}, owner_id: null });
      } catch { /* not found */ }
      setLoading(false);
      return;
    }

    const { data: storeData } = await supabase
      .from('stores')
      .select('id, name, slug, logo_url, settings, owner_id')
      .eq('slug', storeSlug)
      .single();

    if (storeData) setStore(storeData);
    setLoading(false);
  }

  async function loadCustomer() {
    if (!store || !user) return;

    if (isLaravelAuthEnabled()) {
      // In Laravel mode: use user data from auth as customer profile
      setCustomer({
        id: user.id,
        first_name: (user.user_metadata?.first_name as string) || (user.user_metadata?.name as string)?.split(' ')[0] || '',
        last_name: (user.user_metadata?.last_name as string) || '',
        email: user.email || '',
        accepts_marketing: false,
      });
      return;
    }

    const { data: customerData } = await supabase
      .from('customers')
      .select('*')
      .eq('store_id', store.id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (customerData) {
      setCustomer(customerData);
    } else {
      // Auto-create customer record if doesn't exist
      const { data: newCustomer } = await supabase
        .from('customers')
        .insert({
          store_id: store.id,
          user_id: user.id,
          email: user.email || '',
          first_name: user.user_metadata?.first_name || '',
          last_name: user.user_metadata?.last_name || '',
        })
        .select()
        .single();

      if (newCustomer) setCustomer(newCustomer);
    }
  }

  const handleSignOut = async () => {
    await signOut();
    window.location.reload();
  };

  const accountTabs = [
    { id: 'orders', label: 'Orders', icon: Package },
    { id: 'addresses', label: 'Addresses', icon: MapPin },
    { id: 'wishlist', label: 'Wishlist', icon: Heart },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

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
    <ThemeProvider initialThemeId={themeId}>
      <div id="storefront-root" className="min-h-screen bg-background flex flex-col">
        <ThemeAwareHeader
          themeId={themeId}
          storeName={store.name}
          logoUrl={store.logo_url}
          storeSlug={store.slug}
          storeId={store.id}
          cartCount={cartItems.length}
          onCartClick={() => setCartOpen(true)}
          onWishlistClick={() => {}}
          categories={categories}
        />

        <main className="flex-1">
          {!user ? (
            <ThemedAccountContainer themeId={themeId}>
              <StorefrontAuth 
                themeId={themeId} 
                storeSlug={storeSlug!} 
                storeId={store.id}
                storeOwnerId={store.owner_id}
                onSuccess={() => window.location.reload()}
              />
            </ThemedAccountContainer>
          ) : user.id === store.owner_id ? (
            <ThemedAccountContainer themeId={themeId}>
              <ThemedAccountCard themeId={themeId} className="text-center py-12">
                <AlertTriangle className="h-12 w-12 text-amber-500 mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Merchant Account Detected</h3>
                <p className="text-muted-foreground mb-4">
                  Store owners cannot access customer accounts. Please use your merchant dashboard instead.
                </p>
                <Button asChild className={cn(config.buttonClass)}>
                  <Link to="/dashboard">Go to Dashboard</Link>
                </Button>
              </ThemedAccountCard>
            </ThemedAccountContainer>
          ) : (
            <ThemedAccountContainer themeId={themeId}>
              {/* Account Header */}
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                  <div className={cn(
                    'w-14 h-14 rounded-full flex items-center justify-center',
                    'bg-primary/10'
                  )}>
                    <User className={cn('h-7 w-7', config.accentClass)} />
                  </div>
                  <div>
                    <h1 className={cn('text-foreground', config.headerClass)}>
                      {customer?.first_name 
                        ? `Hello, ${customer.first_name}!` 
                        : 'My Account'}
                    </h1>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSignOut}
                  className={cn(config.buttonClass)}
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
                </Button>
              </div>

              {/* Navigation Tabs */}
              <div className="flex flex-wrap gap-2 mb-8 border-b border-border pb-4">
                {accountTabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        'flex items-center gap-2 px-4 py-2 rounded-lg transition-colors',
                        isActive 
                          ? 'bg-primary text-primary-foreground' 
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="text-sm font-medium">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Tab Content */}
              {activeTab === 'orders' && customer && (
                <OrderHistory 
                  themeId={themeId} 
                  storeSlug={storeSlug!} 
                  storeId={store.id}
                  customerId={customer.id}
                />
              )}

              {activeTab === 'addresses' && customer && (
                <AddressBook themeId={themeId} customerId={customer.id} />
              )}

              {activeTab === 'wishlist' && (
                <ThemedAccountCard themeId={themeId} className="text-center py-12">
                  <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">Your Wishlist</h3>
                  <p className="text-muted-foreground mb-4">
                    Items you've saved for later
                  </p>
                  <Button asChild className={cn(config.buttonClass)}>
                    <Link to={`/store/${storeSlug}/wishlist`}>View Wishlist</Link>
                  </Button>
                </ThemedAccountCard>
              )}

              {activeTab === 'settings' && customer && (
                <ThemedAccountCard themeId={themeId}>
                  <h3 className="font-medium mb-4">Account Settings</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm text-muted-foreground">Email</label>
                      <p className="font-medium">{user.email}</p>
                    </div>
                    <div>
                      <label className="text-sm text-muted-foreground">Name</label>
                      <p className="font-medium">
                        {customer.first_name || customer.last_name 
                          ? `${customer.first_name || ''} ${customer.last_name || ''}`.trim()
                          : 'Not set'}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm text-muted-foreground">Marketing Emails</label>
                      <p className="font-medium">
                        {customer.accepts_marketing ? 'Subscribed' : 'Not subscribed'}
                      </p>
                    </div>
                  </div>
                </ThemedAccountCard>
              )}
            </ThemedAccountContainer>
          )}
        </main>

        <ThemedFooter storeName={store.name} storeSlug={store.slug} themeId={themeId} />
        <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} storeSlug={storeSlug!} />
        <MegaMenu 
          open={megaMenuOpen} 
          onClose={() => setMegaMenuOpen(false)} 
          categories={categories} 
          storeSlug={storeSlug!} 
        />
      </div>
    </ThemeProvider>
  );
}

export default function CustomerAccount() {
  const { storeSlug } = useParams();
  
  return (
    <CartProvider storeSlug={storeSlug}>
      <CustomerAccountContent />
    </CartProvider>
  );
}
