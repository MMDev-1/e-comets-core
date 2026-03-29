import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { isLaravelAuthEnabled, laravelApiJson } from '@/lib/laravelApi';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { 
  Package, 
  ShoppingCart, 
  Users, 
  DollarSign,
  ArrowUpRight,
  Plus
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface StoreStats {
  totalProducts: number;
  totalCategories: number;
  totalOrders: number;
  totalCustomers: number;
  paidRevenue: number;
  totalRevenue: number;
  paidOrders: number;
  unpaidOrders: number;
}

interface SetupStep {
  id: string;
  title: string;
  description: string;
  link: string;
  check: (stats: StoreStats & { hasShipping: boolean; hasPayments: boolean; hasTheme: boolean; hasDomain: boolean }) => boolean;
}

export function DashboardOverview() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [storeId, setStoreId] = useState<string | null>(null);
  const [stats, setStats] = useState<StoreStats>({
    totalProducts: 0,
    totalCategories: 0,
    totalOrders: 0,
    totalCustomers: 0,
    paidRevenue: 0,
    totalRevenue: 0,
    paidOrders: 0,
    unpaidOrders: 0
  });
  const [storeName, setStoreName] = useState<string>('');
  const [setupData, setSetupData] = useState({
    hasShipping: false,
    hasPayments: false,
    hasTheme: false,
    hasDomain: false
  });

  useEffect(() => {
    async function fetchStats() {
      if (!user) return;

      if (isLaravelAuthEnabled()) {
        try {
          const storesRes = await laravelApiJson<{ data: Array<{ id: string; name: string; settings: Record<string, unknown> | null; custom_domain?: string | null }> }>('/api/v1/merchant/stores');
          const store = storesRes.data[0];
          if (!store) return;

          setStoreId(store.id);
          setStoreName(store.name);

          const [productsRes, categoriesRes, ordersRes, customersRes, shippingRes] = await Promise.all([
            laravelApiJson<{ meta: { total: number } }>(`/api/v1/merchant/stores/${store.id}/products?per_page=1`),
            laravelApiJson<{ meta: { total: number } }>(`/api/v1/merchant/stores/${store.id}/categories?per_page=1`),
            laravelApiJson<{ data: Array<{ id: string; total: number; status: string; paid_at: string | null }>; meta: { total: number } }>(`/api/v1/merchant/stores/${store.id}/orders?per_page=100`),
            laravelApiJson<{ meta: { total: number } }>(`/api/v1/merchant/stores/${store.id}/customers?per_page=1`),
            laravelApiJson<{ meta: { total: number } }>(`/api/v1/merchant/stores/${store.id}/shipping-methods?per_page=1`),
          ]);

          const orders = ordersRes.data || [];
          const paidOrders = orders.filter(o => o.paid_at !== null && o.status !== 'canceled' && o.status !== 'refunded');
          const activeOrders = orders.filter(o => o.status !== 'canceled' && o.status !== 'refunded');
          const paidRevenue = paidOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);
          const totalRevenue = activeOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);

          const settings = store.settings as Record<string, unknown> | null;
          const hasTheme = !!(settings?.sections && Array.isArray(settings.sections) && settings.sections.length > 0);

          setStats({
            totalProducts: productsRes.meta?.total ?? 0,
            totalCategories: categoriesRes.meta?.total ?? 0,
            totalOrders: ordersRes.meta?.total ?? activeOrders.length,
            totalCustomers: customersRes.meta?.total ?? 0,
            paidRevenue,
            totalRevenue,
            paidOrders: paidOrders.length,
            unpaidOrders: activeOrders.filter(o => o.paid_at === null).length,
          });

          setSetupData({
            hasShipping: (shippingRes.meta?.total ?? 0) > 0,
            hasPayments: false, // no payment_methods endpoint in Laravel yet
            hasTheme,
            hasDomain: !!store.custom_domain,
          });
        } catch {
          // leave stats at default zeros
        }
        return;
      }

      // Get store info
      const { data: store } = await supabase
        .from('stores')
        .select('id, name, settings')
        .eq('owner_id', user.id)
        .maybeSingle();

      if (!store) return;

      setStoreId(store.id);
      setStoreName(store.name);

      // Check if theme is configured (has sections in settings)
      const settings = store.settings as Record<string, unknown> | null;
      const hasTheme = !!(settings?.sections && Array.isArray(settings.sections) && settings.sections.length > 0);

      // Fetch counts in parallel
      const [productsRes, categoriesRes, ordersRes, customersRes, shippingRes, paymentsRes] = await Promise.all([
        supabase.from('products').select('id', { count: 'exact', head: true }).eq('store_id', store.id),
        supabase.from('categories').select('id', { count: 'exact', head: true }).eq('store_id', store.id),
        supabase.from('orders').select('id, total, status, paid_at').eq('store_id', store.id),
        supabase.from('customers').select('id', { count: 'exact', head: true }).eq('store_id', store.id),
        supabase.from('shipping_methods').select('id', { count: 'exact', head: true }).eq('store_id', store.id).eq('is_active', true),
        supabase.from('payment_methods').select('id', { count: 'exact', head: true }).eq('store_id', store.id).eq('is_active', true)
      ]);

      const orders = ordersRes.data || [];

      const paidOrders = orders.filter(o =>
        o.paid_at !== null &&
        o.status !== 'canceled' &&
        o.status !== 'refunded'
      );
      const paidRevenue = paidOrders.reduce((sum, order) => sum + Number(order.total || 0), 0);
      const activeOrders = orders.filter(o => o.status !== 'canceled' && o.status !== 'refunded');
      const totalRevenue = activeOrders.reduce((sum, order) => sum + Number(order.total || 0), 0);
      const paidCount = paidOrders.length;
      const unpaidCount = activeOrders.filter(o => o.paid_at === null).length;

      setStats({
        totalProducts: productsRes.count || 0,
        totalCategories: categoriesRes.count || 0,
        totalOrders: activeOrders.length,
        totalCustomers: customersRes.count || 0,
        paidRevenue,
        totalRevenue,
        paidOrders: paidCount,
        unpaidOrders: unpaidCount
      });

      setSetupData({
        hasShipping: (shippingRes.count || 0) > 0,
        hasPayments: (paymentsRes.count || 0) > 0,
        hasTheme,
        hasDomain: false
      });
    }

    fetchStats();
  }, [user]);

  // Setup steps configuration
  const setupSteps: SetupStep[] = [
    {
      id: 'categories',
      title: 'Create categories',
      description: 'Organize your products',
      link: '/dashboard/categories',
      check: (s) => s.totalCategories > 0
    },
    {
      id: 'products',
      title: 'Add products',
      description: 'Upload images and set pricing',
      link: '/dashboard/products/new',
      check: (s) => s.totalProducts > 0
    },
    {
      id: 'shipping',
      title: 'Set up shipping',
      description: 'Configure delivery options',
      link: '/dashboard/shipping',
      check: (s) => s.hasShipping
    },
    {
      id: 'payments',
      title: 'Configure payments',
      description: 'Enable payment methods',
      link: '/dashboard/payments',
      check: (s) => s.hasPayments
    },
    {
      id: 'theme',
      title: 'Customize your theme',
      description: 'Design your storefront',
      link: '/dashboard/themes',
      check: (s) => s.hasTheme
    },
    {
      id: 'domain',
      title: 'Connect domain',
      description: 'Use your own domain name',
      link: '/dashboard/domain',
      check: (s) => s.hasDomain
    }
  ];

  const completedSteps = setupSteps.filter(step => step.check({ ...stats, ...setupData })).length;
  const totalSteps = setupSteps.length;

  const statCards = [
    {
      title: 'Paid Revenue',
      value: `$${stats.paidRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      icon: DollarSign,
      description: `From ${stats.paidOrders} paid orders`,
    },
    {
      title: 'Total Orders Value',
      value: `$${stats.totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      icon: ShoppingCart,
      description: `${stats.totalOrders} orders (${stats.unpaidOrders} unpaid)`,
    },
    {
      title: 'Products',
      value: stats.totalProducts.toString(),
      icon: Package,
      description: `In ${stats.totalCategories} categories`,
    },
    {
      title: 'Customers',
      value: stats.totalCustomers.toString(),
      icon: Users,
      description: 'Total registered',
    }
  ];

  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            Welcome back{storeName ? `, ${storeName}` : ''}
          </h2>
          <p className="text-muted-foreground">
            Here's what's happening with your store today.
          </p>
        </div>
        <Button asChild>
          <Link to="/dashboard/products/new">
            <Plus className="mr-2 h-4 w-4" />
            Add Product
          </Link>
        </Button>
      </div>

      {/* Stats grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.title} className="border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick actions & Getting Started */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
            <CardDescription>Common tasks to manage your store</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            <Button variant="outline" className="justify-between" asChild>
              <Link to="/dashboard/products/new">
                Add a new product
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" className="justify-between" asChild>
              <Link to="/dashboard/orders">
                View orders
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" className="justify-between" asChild>
              <Link to="/dashboard/discounts">
                Create discount code
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" className="justify-between" asChild>
              <Link to="/dashboard/themes">
                Customize theme
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg">Getting Started</CardTitle>
                <CardDescription>Complete these steps to launch your store</CardDescription>
              </div>
              <div className="text-sm font-medium text-muted-foreground">
                {completedSteps}/{totalSteps}
              </div>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-muted rounded-full h-2 mt-3">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-300" 
                style={{ width: `${(completedSteps / totalSteps) * 100}%` }}
              />
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {setupSteps.map((step, index) => {
              const isCompleted = step.check({ ...stats, ...setupData });
              return (
                <Link 
                  key={step.id} 
                  to={step.link}
                  className={`flex items-center gap-3 p-2 rounded-lg transition-colors hover:bg-muted/50 ${
                    isCompleted ? 'opacity-60' : ''
                  }`}
                >
                  <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-medium ${
                    isCompleted 
                      ? 'bg-primary text-primary-foreground' 
                      : 'bg-muted text-muted-foreground'
                  }`}>
                    {isCompleted ? '✓' : index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${isCompleted ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                      {step.title}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">{step.description}</p>
                  </div>
                  {!isCompleted && <ArrowUpRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />}
                </Link>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
