import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Store, CreditCard, AlertCircle, TrendingUp, Clock, Bell, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { AdminPlatformAnalytics } from './AdminPlatformAnalytics';

interface Stats {
  totalUsers: number;
  totalStores: number;
  activeSubscriptions: number;
  trialSubscriptions: number;
  pendingPayments: number;
  adminCount: number;
  merchantCount: number;
}

interface RecentStore {
  id: string;
  name: string;
  slug: string;
  subscription_status: string;
  subscription_plan: string;
  created_at: string;
}

interface PendingInvoice {
  id: string;
  invoice_number: string;
  amount: number;
  store_name: string;
  payment_reference: string;
}

export function AdminOverview() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    totalStores: 0,
    activeSubscriptions: 0,
    trialSubscriptions: 0,
    pendingPayments: 0,
    adminCount: 0,
    merchantCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [recentStores, setRecentStores] = useState<RecentStore[]>([]);
  const [pendingInvoices, setPendingInvoices] = useState<PendingInvoice[]>([]);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Fetch user roles stats
      const { data: roles } = await (supabase as any)
        .from('user_roles')
        .select('role');

      const rolesArray = roles || [];
      const adminCount = rolesArray.filter((r: any) => r.role === 'admin').length;
      const merchantCount = rolesArray.filter((r: any) => r.role === 'merchant').length;

      // Fetch stores stats
      const { data: stores } = await (supabase as any)
        .from('stores')
        .select('id, name, subscription_status, subscription_plan, created_at, slug')
        .order('created_at', { ascending: false });

      const storesArray = stores || [];
      const totalStores = storesArray.length;
      const activeSubscriptions = storesArray.filter((s: any) => s.subscription_status === 'active').length;
      const trialSubscriptions = storesArray.filter((s: any) => s.subscription_status === 'trial').length;

      // Fetch pending invoices with payment reference (submitted payments)
      const { data: invoices } = await (supabase as any)
        .from('subscription_invoices')
        .select('id, invoice_number, amount, store_id, payment_reference')
        .eq('status', 'pending')
        .not('payment_reference', 'is', null);

      // Enrich invoices with store names
      const enrichedInvoices = await Promise.all(
        (invoices || []).map(async (inv: any) => {
          const { data: store } = await supabase
            .from('stores')
            .select('name')
            .eq('id', inv.store_id)
            .maybeSingle();
          return {
            id: inv.id,
            invoice_number: inv.invoice_number,
            amount: inv.amount,
            store_name: store?.name || 'Unknown',
            payment_reference: inv.payment_reference,
          };
        })
      );
      setPendingInvoices(enrichedInvoices);

      // Fetch total profiles (users)
      const { count: userCount } = await (supabase as any)
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      setStats({
        totalUsers: userCount || 0,
        totalStores,
        activeSubscriptions,
        trialSubscriptions,
        pendingPayments: enrichedInvoices.length,
        adminCount,
        merchantCount,
      });

      setRecentStores(storesArray.slice(0, 5));
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      description: `${stats.adminCount} admins, ${stats.merchantCount} merchants`,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Total Stores',
      value: stats.totalStores,
      icon: Store,
      description: 'Registered stores',
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
    {
      title: 'Active Subscriptions',
      value: stats.activeSubscriptions,
      icon: CreditCard,
      description: `${stats.trialSubscriptions} on trial`,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'Pending Payments',
      value: stats.pendingPayments,
      icon: AlertCircle,
      description: 'Awaiting verification',
      color: stats.pendingPayments > 0 ? 'text-amber-600' : 'text-muted-foreground',
      bgColor: stats.pendingPayments > 0 ? 'bg-amber-100' : 'bg-muted',
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="h-4 bg-muted rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-muted rounded w-1/3"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.title} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => {
            if (stat.title === 'Pending Payments') navigate('/admin/subscriptions');
            if (stat.title === 'Total Stores') navigate('/admin/stores');
            if (stat.title === 'Total Users') navigate('/admin/users');
          }}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pending Payments Alert */}
      {pendingInvoices.length > 0 && (
        <Card className="border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Bell className="h-4 w-4 text-amber-600" />
              Payments Awaiting Verification
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {pendingInvoices.slice(0, 3).map(inv => (
                <div key={inv.id} className="flex items-center justify-between p-2 bg-background rounded-md">
                  <div>
                    <p className="font-medium text-sm">{inv.store_name}</p>
                    <p className="text-xs text-muted-foreground">{inv.invoice_number}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">${inv.amount}</p>
                    <p className="text-xs text-muted-foreground">Ref: {inv.payment_reference}</p>
                  </div>
                </div>
              ))}
              {pendingInvoices.length > 3 && (
                <p className="text-xs text-muted-foreground text-center">
                  +{pendingInvoices.length - 3} more pending
                </p>
              )}
            </div>
            <Button 
              className="w-full mt-3" 
              variant="outline"
              onClick={() => navigate('/admin/subscriptions')}
            >
              Review All Payments
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Platform Analytics */}
      <AdminPlatformAnalytics />

      {/* Quick Actions & Recent Stores */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-muted-foreground" />
              Quick Actions
            </CardTitle>
            <CardDescription>Common admin tasks</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button 
              variant="outline" 
              className="w-full justify-start"
              onClick={() => navigate('/admin/access')}
            >
              <Users className="h-4 w-4 mr-2" />
              Manage User Roles
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-start"
              onClick={() => navigate('/admin/subscriptions')}
            >
              <CreditCard className="h-4 w-4 mr-2" />
              Review Subscriptions
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-start"
              onClick={() => navigate('/admin/support')}
            >
              <MessageSquare className="h-4 w-4 mr-2" />
              Merchant Support FAQs
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-start"
              onClick={() => navigate('/admin/settings')}
            >
              <Store className="h-4 w-4 mr-2" />
              Platform Settings
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-muted-foreground" />
              Recent Stores
            </CardTitle>
            <CardDescription>Latest registered stores</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentStores.map((store) => (
                <div key={store.id} className="flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm truncate">{store.name}</p>
                    <p className="text-xs text-muted-foreground">/{store.slug}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant="secondary" className="text-xs">
                      {store.subscription_plan || 'starter'}
                    </Badge>
                    <Badge 
                      variant={store.subscription_status === 'active' ? 'default' : 'outline'}
                      className="text-xs"
                    >
                      {store.subscription_status}
                    </Badge>
                  </div>
                </div>
              ))}
              {recentStores.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No stores yet
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
