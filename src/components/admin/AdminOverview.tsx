import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Store, CreditCard, AlertCircle, TrendingUp, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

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
        .select('id, name, subscription_status, created_at, slug')
        .order('created_at', { ascending: false });

      const storesArray = stores || [];
      const totalStores = storesArray.length;
      const activeSubscriptions = storesArray.filter((s: any) => s.subscription_status === 'active').length;
      const trialSubscriptions = storesArray.filter((s: any) => s.subscription_status === 'trial').length;

      // Fetch pending invoices
      const { data: invoices } = await (supabase as any)
        .from('subscription_invoices')
        .select('id')
        .eq('status', 'pending')
        .not('payment_reference', 'is', null);

      // Fetch total profiles (users)
      const { count: userCount } = await (supabase as any)
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      setStats({
        totalUsers: userCount || 0,
        totalStores,
        activeSubscriptions,
        trialSubscriptions,
        pendingPayments: invoices?.length || 0,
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
    },
    {
      title: 'Total Stores',
      value: stats.totalStores,
      icon: Store,
      description: 'Registered stores',
    },
    {
      title: 'Active Subscriptions',
      value: stats.activeSubscriptions,
      icon: CreditCard,
      description: `${stats.trialSubscriptions} on trial`,
    },
    {
      title: 'Pending Payments',
      value: stats.pendingPayments,
      icon: AlertCircle,
      description: 'Awaiting verification',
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
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className="p-2 rounded-lg bg-muted">
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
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
              onClick={() => navigate('/admin/roles')}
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
                  <div>
                    <p className="font-medium text-sm">{store.name}</p>
                    <p className="text-xs text-muted-foreground">/{store.slug}</p>
                  </div>
                  <span className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground">
                    {store.subscription_status}
                  </span>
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
