import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useStore } from '@/hooks/useStore';
import { supabase } from '@/integrations/supabase/client';
import { isLaravelAuthEnabled } from '@/lib/laravelApi';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { DashboardOverview } from '@/components/dashboard/DashboardOverview';
import { OnboardingWizard } from '@/components/dashboard/OnboardingWizard';

import { ProductList } from '@/components/dashboard/ProductList';
import { ProductForm } from '@/components/dashboard/ProductForm';
import { OrderList } from '@/components/dashboard/OrderList';
import { OrderDetail } from '@/components/dashboard/OrderDetail';
import { CustomerList } from '@/components/dashboard/CustomerList';
import { DiscountList } from '@/components/dashboard/DiscountList';
import { AnalyticsDashboard } from '@/components/dashboard/AnalyticsDashboard';
import { CategoryList } from '@/components/dashboard/CategoryList';
import { StoreSettings } from '@/components/dashboard/StoreSettings';
import { CatalogPriceRules } from '@/components/dashboard/CatalogPriceRules';
import { ProductLabels } from '@/components/dashboard/ProductLabels';
import { InventoryManagement } from '@/components/dashboard/InventoryManagement';
import { ShippingMethods } from '@/components/dashboard/ShippingMethods';
import { PaymentMethods } from '@/components/dashboard/PaymentMethods';
import { CMSPagesEditor } from '@/components/dashboard/CMSPagesEditor';
import { NewsletterSubscribers } from '@/components/dashboard/NewsletterSubscribers';
import { PromoBanners } from '@/components/dashboard/PromoBanners';
import { SubscriptionManager } from '@/components/dashboard/SubscriptionManager';
import { SubscriptionAlert } from '@/components/dashboard/SubscriptionAlert';
import { AdminSubscriptions } from '@/components/dashboard/AdminSubscriptions';
import { SuperAdminPanel } from '@/components/dashboard/SuperAdminPanel';
import { MerchantStaffAccess } from '@/components/dashboard/MerchantStaffAccess';
import { SubscriptionSettings } from '@/components/dashboard/SubscriptionSettings';
import { NotificationSettings } from '@/components/dashboard/NotificationSettings';
import { LowStockAlerts } from '@/components/dashboard/LowStockAlerts';
import { DomainConnect } from '@/components/dashboard/DomainConnect';
import { ActivityLog } from '@/components/dashboard/ActivityLog';
import { WebhookIntegrations } from '@/components/dashboard/WebhookIntegrations';
import { SupportChat } from '@/components/dashboard/SupportChat';
import { AbandonedCartSettings } from '@/components/dashboard/AbandonedCartSettings';
import { useWebhookDispatcher } from '@/hooks/useWebhookDispatcher';
import { Loader2 } from 'lucide-react';

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const { stores, loading: storeLoading } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [hasStore, setHasStore] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useWebhookDispatcher();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/merchant/auth?mode=signin');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    async function checkStoreAndRole() {
      if (!user) return;

      if (isLaravelAuthEnabled()) {
        const roles =
          (user.user_metadata as { laravel_roles?: string[] } | undefined)?.laravel_roles ?? [];
        if (roles.includes('admin')) {
          setIsAdmin(true);
          setLoading(false);
          navigate('/admin');
          return;
        }
        setIsAdmin(false);
        if (!storeLoading) {
          setHasStore(stores.length > 0);
          setLoading(false);
        }
        return;
      }

      const { data: adminRole } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .eq('role', 'admin')
        .maybeSingle();

      if (adminRole) {
        setIsAdmin(true);
        setLoading(false);
        navigate('/admin');
        return;
      }

      const { data: storesData } = await supabase
        .from('stores')
        .select('id')
        .eq('owner_id', user.id)
        .limit(1);

      setHasStore(!!storesData && storesData.length > 0);
      setLoading(false);
    }

    if (user) {
      void checkStoreAndRole();
    }
  }, [user, navigate, storeLoading, stores.length]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || isAdmin) {
    return null;
  }

  if (hasStore === false) {
    return <OnboardingWizard onComplete={() => setHasStore(true)} />;
  }

  const getContent = () => {
    const path = location.pathname;
    
    if (path === '/dashboard/products/new') return <ProductForm />;
    if (path.startsWith('/dashboard/products/') && path !== '/dashboard/products') return <ProductForm />;
    if (path === '/dashboard/products') return <ProductList />;
    if (path.startsWith('/dashboard/orders/') && path !== '/dashboard/orders') return <OrderDetail />;
    if (path === '/dashboard/orders') return <OrderList />;
    if (path === '/dashboard/customers') return <CustomerList />;
    if (path === '/dashboard/discounts') return <DiscountList />;
    if (path === '/dashboard/categories') return <CategoryList />;
    if (path === '/dashboard/shipping') return <ShippingMethods />;
    if (path === '/dashboard/payments') return <PaymentMethods />;
    if (path === '/dashboard/analytics') return <AnalyticsDashboard />;
    if (path === '/dashboard/store' || path === '/dashboard/settings') return <StoreSettings />;
    if (path === '/dashboard/price-rules') return <CatalogPriceRules />;
    if (path === '/dashboard/labels') return <ProductLabels />;
    if (path === '/dashboard/inventory') return <InventoryManagement />;
    if (path === '/dashboard/alerts') return <LowStockAlerts />;
    if (path === '/dashboard/pages') return <CMSPagesEditor />;
    if (path === '/dashboard/newsletter') return <NewsletterSubscribers />;
    if (path === '/dashboard/banners') return <PromoBanners />;
    if (path === '/dashboard/subscription') return <SubscriptionManager />;
    if (path === '/dashboard/notifications' || path === '/dashboard/whatsapp') return <NotificationSettings />;
    if (path === '/dashboard/admin/subscriptions') return <AdminSubscriptions />;
    if (path === '/dashboard/admin/roles') return <SuperAdminPanel />;
    if (path === '/dashboard/admin/settings') return <SubscriptionSettings />;
    if (path === '/dashboard/staff') return <MerchantStaffAccess />;
    if (path === '/dashboard/domain') return <DomainConnect />;
    if (path === '/dashboard/activity') return <ActivityLog />;
    if (path === '/dashboard/webhooks') return <WebhookIntegrations />;
    if (path === '/dashboard/abandoned-carts') return <AbandonedCartSettings />;
    
    return <DashboardOverview />;
  };

  const getTitle = () => {
    const path = location.pathname;
    if (path.includes('/products')) return 'Products';
    if (path.includes('/inventory')) return 'Inventory';
    if (path.includes('/alerts')) return 'Low Stock Alerts';
    if (path.includes('/orders')) return 'Orders';
    if (path.includes('/customers')) return 'Customers';
    if (path.includes('/discounts')) return 'Discounts';
    if (path.includes('/categories')) return 'Categories';
    if (path.includes('/themes')) return 'Store Theme';
    if (path.includes('/analytics')) return 'Analytics';
    if (path.includes('/store') || path.includes('/settings')) return 'Store Settings';
    if (path.includes('/subscription')) return 'Subscription';
    if (path.includes('/notifications') || path.includes('/whatsapp')) return 'Notifications';
    if (path.includes('/admin/subscriptions')) return 'Admin: Subscriptions';
    if (path.includes('/admin/roles')) return 'Admin: User Roles';
    if (path.includes('/admin/settings')) return 'Admin: Settings';
    if (path.includes('/staff')) return 'Staff Access';
    if (path.includes('/domain')) return 'Custom Domain';
    if (path.includes('/activity')) return 'Activity Log';
    if (path.includes('/webhooks')) return 'Webhook Integrations';
    if (path.includes('/abandoned-carts')) return 'Abandoned Cart Recovery';
    return 'Dashboard';
  };

  return (
    <SidebarProvider>
      <div className="h-screen flex w-full bg-background overflow-hidden">
        <DashboardSidebar />
        <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <header className="h-14 border-b border-border flex items-center px-4 gap-4 bg-card shrink-0">
            <SidebarTrigger />
            <h1 className="font-semibold text-foreground">{getTitle()}</h1>
          </header>
          <div className="flex-1 p-6 overflow-auto">
            <SubscriptionAlert />
            {getContent()}
          </div>
          {/* Floating Support Chat */}
          <SupportChat />
        </main>
      </div>
    </SidebarProvider>
  );
}
