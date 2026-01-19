import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { DashboardOverview } from '@/components/dashboard/DashboardOverview';
import { StoreSetup } from '@/components/dashboard/StoreSetup';
import { ProductList } from '@/components/dashboard/ProductList';
import { ProductForm } from '@/components/dashboard/ProductForm';
import { OrderList } from '@/components/dashboard/OrderList';
import { OrderDetail } from '@/components/dashboard/OrderDetail';
import { CustomerList } from '@/components/dashboard/CustomerList';
import { DiscountList } from '@/components/dashboard/DiscountList';
import { ThemeBuilder } from '@/components/dashboard/ThemeBuilder';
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
import { UnifiedPageBuilder } from '@/components/dashboard/UnifiedPageBuilder';
import { ThemeSelection } from '@/components/dashboard/ThemeSelection';
import { useWebhookDispatcher } from '@/hooks/useWebhookDispatcher';
import { Loader2 } from 'lucide-react';

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [hasStore, setHasStore] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  // Initialize webhook dispatcher for real-time webhook triggering
  // MUST be called before any early returns to follow React hooks rules
  useWebhookDispatcher();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    async function checkStoreAndRole() {
      if (!user) return;
      
      // Check if user is admin - admins cannot have stores
      const { data: adminRole } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .eq('role', 'admin')
        .maybeSingle();

      if (adminRole) {
        setIsAdmin(true);
        setLoading(false);
        // Redirect admin to admin dashboard
        navigate('/admin');
        return;
      }

      const { data: stores } = await supabase
        .from('stores')
        .select('id')
        .eq('owner_id', user.id)
        .limit(1);

      setHasStore(stores && stores.length > 0);
      setLoading(false);
    }

    if (user) {
      checkStoreAndRole();
    }
  }, [user, navigate]);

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
    return <StoreSetup onComplete={() => setHasStore(true)} />;
  }

  // Determine which component to render based on the current route
  const getContent = () => {
    const path = location.pathname;
    
    if (path === '/dashboard/products/new') {
      return <ProductForm />;
    }
    if (path.startsWith('/dashboard/products/') && path !== '/dashboard/products') {
      return <ProductForm />;
    }
    if (path === '/dashboard/products') {
      return <ProductList />;
    }
    if (path.startsWith('/dashboard/orders/') && path !== '/dashboard/orders') {
      return <OrderDetail />;
    }
    if (path === '/dashboard/orders') {
      return <OrderList />;
    }
    if (path === '/dashboard/customers') {
      return <CustomerList />;
    }
    if (path === '/dashboard/discounts') {
      return <DiscountList />;
    }
    if (path === '/dashboard/categories') {
      return <CategoryList />;
    }
    if (path === '/dashboard/shipping') {
      return <ShippingMethods />;
    }
    if (path === '/dashboard/payments') {
      return <PaymentMethods />;
    }
    if (path === '/dashboard/theme' || path === '/dashboard/theme-builder') {
      return <ThemeBuilder />;
    }
    if (path === '/dashboard/themes') {
      return <ThemeSelection />;
    }
    if (path === '/dashboard/page-builder') {
      return <UnifiedPageBuilder />;
    }
    if (path === '/dashboard/analytics') {
      return <AnalyticsDashboard />;
    }
    if (path === '/dashboard/store' || path === '/dashboard/settings') {
      return <StoreSettings />;
    }
    if (path === '/dashboard/price-rules') {
      return <CatalogPriceRules />;
    }
    if (path === '/dashboard/labels') {
      return <ProductLabels />;
    }
    if (path === '/dashboard/inventory') {
      return <InventoryManagement />;
    }
    if (path === '/dashboard/alerts') {
      return <LowStockAlerts />;
    }
    if (path === '/dashboard/pages') {
      return <CMSPagesEditor />;
    }
    if (path === '/dashboard/newsletter') {
      return <NewsletterSubscribers />;
    }
    if (path === '/dashboard/banners') {
      return <PromoBanners />;
    }
    if (path === '/dashboard/subscription') {
      return <SubscriptionManager />;
    }
    if (path === '/dashboard/notifications' || path === '/dashboard/whatsapp') {
      return <NotificationSettings />;
    }
    if (path === '/dashboard/admin/subscriptions') {
      return <AdminSubscriptions />;
    }
    if (path === '/dashboard/admin/roles') {
      return <SuperAdminPanel />;
    }
    if (path === '/dashboard/admin/settings') {
      return <SubscriptionSettings />;
    }
    if (path === '/dashboard/staff') {
      return <MerchantStaffAccess />;
    }
    if (path === '/dashboard/domain') {
      return <DomainConnect />;
    }
    if (path === '/dashboard/activity') {
      return <ActivityLog />;
    }
    if (path === '/dashboard/webhooks') {
      return <WebhookIntegrations />;
    }
    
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
    if (path.includes('/theme')) return 'Theme Builder';
    if (path.includes('/page-builder')) return 'Page Builder';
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
    return 'Dashboard';
  };

  // Theme customizer uses full width layout
  const isFullWidthPage = location.pathname === '/dashboard/theme' || location.pathname === '/dashboard/page-builder';

  return (
    <SidebarProvider>
      <div className="h-screen flex w-full bg-background overflow-hidden">
        <DashboardSidebar />
        <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {!isFullWidthPage && (
            <header className="h-14 border-b border-border flex items-center px-4 gap-4 bg-card shrink-0">
              <SidebarTrigger />
              <h1 className="font-semibold text-foreground">{getTitle()}</h1>
            </header>
          )}
          <div className={isFullWidthPage ? 'flex-1 min-h-0 overflow-hidden' : 'flex-1 p-6 overflow-auto'}>
            {!isFullWidthPage && <SubscriptionAlert />}
            {getContent()}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
