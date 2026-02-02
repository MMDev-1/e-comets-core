// Admin Overview Panel - Platform Summary
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Users, Store, CreditCard, ShoppingCart, TrendingUp, TrendingDown,
  AlertCircle, Bell, ArrowRight, DollarSign, Package, Activity,
  CheckCircle, Clock, XCircle
} from 'lucide-react';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';
import { useNavigate } from 'react-router-dom';

interface PlatformStats {
  totalUsers: number;
  totalStores: number;
  activeStores: number;
  totalOrders: number;
  totalRevenue: number;
  monthlyRevenue: number;
  activeSubscriptions: number;
  trialSubscriptions: number;
  pendingPayments: number;
  newUsersToday: number;
  newStoresToday: number;
  newOrdersToday: number;
}

interface Alert {
  id: string;
  type: 'warning' | 'error' | 'info';
  title: string;
  description: string;
  action?: string;
  actionUrl?: string;
}

interface PendingInvoice {
  id: string;
  invoice_number: string;
  amount: number;
  status: string;
  payment_reference: string | null;
  store_id: string;
  store_name?: string;
  created_at: string;
}

export function AdminOverviewPanel() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [pendingInvoices, setPendingInvoices] = useState<PendingInvoice[]>([]);
  const [processingInvoice, setProcessingInvoice] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlatformData();
  }, []);

  async function fetchPlatformData() {
    setLoading(true);
    const today = new Date();
    const todayStart = new Date(today.setHours(0, 0, 0, 0)).toISOString();
    const monthStart = startOfMonth(new Date()).toISOString();
    const monthEnd = endOfMonth(new Date()).toISOString();

    const [
      storesResult,
      orderCountResult,
      orderTotalsResult,
      monthlyOrdersResult,
      todayOrdersResult,
      pendingPaymentsResult,
      userCountResult,
      newUsersTodayResult,
      activityLogsResult,
      pendingInvoicesResult,
    ] = await Promise.all([
      supabase.from('stores').select('id, is_active, subscription_status, created_at', { count: 'exact' }),
      supabase.from('orders').select('id', { count: 'exact', head: true }),
      supabase.from('orders').select('total'),
      supabase.from('orders').select('total').gte('created_at', monthStart).lte('created_at', monthEnd),
      supabase.from('orders').select('id', { count: 'exact', head: true }).gte('created_at', todayStart),
      supabase
        .from('subscription_invoices')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'pending')
        .not('payment_reference', 'is', null),
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('profiles').select('id', { count: 'exact', head: true }).gte('created_at', todayStart),
      supabase.from('activity_log').select('*').order('created_at', { ascending: false }).limit(5),
      supabase
        .from('subscription_invoices')
        .select('id, invoice_number, amount, status, payment_reference, store_id, created_at')
        .in('status', ['pending', 'submitted', 'pending_verification', 'awaiting_verification'])
        .not('payment_reference', 'is', null)
        .order('created_at', { ascending: false })
        .limit(5),
    ]);

    const stores = storesResult.data || [];
    const storeCount = storesResult.count || 0;
    const activeStores = stores.filter((s) => s.is_active)?.length || 0;
    const activeSubscriptions = stores.filter((s) => s.subscription_status === 'active')?.length || 0;
    const trialSubscriptions = stores.filter((s) => s.subscription_status === 'trial')?.length || 0;
    const newStoresToday = stores.filter((s) => new Date(s.created_at) >= new Date(todayStart)).length;

    const orderTotals = orderTotalsResult.data || [];
    const totalRevenue = orderTotals.reduce((sum, o) => sum + (o.total || 0), 0);
    const monthlyOrders = monthlyOrdersResult.data || [];
    const monthlyRevenue = monthlyOrders.reduce((sum, o) => sum + (o.total || 0), 0);
    const orderCount = orderCountResult.count || 0;
    const todayOrders = todayOrdersResult.count || 0;
    const pendingPayments = pendingPaymentsResult.count || 0;
    const userCount = userCountResult.count || 0;
    const newUsersToday = newUsersTodayResult.count || 0;
    const activityLogs = activityLogsResult.data || [];
    const pendingInvoiceRows = pendingInvoicesResult.data || [];
    const pendingStoreIds = Array.from(new Set(pendingInvoiceRows.map((inv) => inv.store_id)));
    const { data: pendingStores } = pendingStoreIds.length
      ? await supabase.from('stores').select('id, name').in('id', pendingStoreIds)
      : { data: [] };
    const pendingStoreMap = new Map((pendingStores || []).map((store) => [store.id, store.name]));
    const enrichedPendingInvoices = pendingInvoiceRows.map((inv) => ({
      ...inv,
      store_name: pendingStoreMap.get(inv.store_id) || 'Unknown',
    }));

    setStats({
      totalUsers: userCount,
      totalStores: storeCount,
      activeStores,
      totalOrders: orderCount,
      totalRevenue,
      monthlyRevenue,
      activeSubscriptions,
      trialSubscriptions,
      pendingPayments,
      newUsersToday,
      newStoresToday,
      newOrdersToday: todayOrders,
    });

    // Build alerts
    const alertList: Alert[] = [];
    if (pendingPayments && pendingPayments > 0) {
      alertList.push({
        id: 'pending-payments',
        type: 'warning',
        title: `${pendingPayments} pending payment${pendingPayments > 1 ? 's' : ''}`,
        description: 'Payment submissions awaiting verification',
        action: 'Review',
        actionUrl: '/admin/subscriptions',
      });
    }
    if (trialSubscriptions > 5) {
      alertList.push({
        id: 'trials',
        type: 'info',
        title: `${trialSubscriptions} stores on trial`,
        description: 'Consider outreach to convert trials',
      });
    }
    setAlerts(alertList);
    setRecentActivity(activityLogs || []);
    setPendingInvoices(enrichedPendingInvoices);
    setLoading(false);
  }

  const approvePendingInvoice = async (invoiceId: string) => {
    setProcessingInvoice(invoiceId);
    const { error } = await supabase
      .from('subscription_invoices')
      .update({ status: 'paid', paid_at: new Date().toISOString() })
      .eq('id', invoiceId);
    if (error) {
      setProcessingInvoice(null);
      return;
    }
    await fetchPlatformData();
    setProcessingInvoice(null);
  };

  const rejectPendingInvoice = async (invoiceId: string) => {
    setProcessingInvoice(invoiceId);
    const { error } = await supabase
      .from('subscription_invoices')
      .update({ status: 'rejected' })
      .eq('id', invoiceId);
    if (error) {
      setProcessingInvoice(null);
      return;
    }
    await fetchPlatformData();
    setProcessingInvoice(null);
  };

  const statCards = [
    {
      title: 'Total Revenue',
      value: `$${(stats?.totalRevenue || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      change: '+12.5%',
      trend: 'up',
      icon: DollarSign,
      color: 'text-green-600',
      bgColor: 'bg-green-100 dark:bg-green-900/20',
    },
    {
      title: 'Active Stores',
      value: stats?.activeStores || 0,
      subtitle: `${stats?.totalStores || 0} total`,
      icon: Store,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100 dark:bg-blue-900/20',
    },
    {
      title: 'Total Orders',
      value: stats?.totalOrders || 0,
      subtitle: `${stats?.newOrdersToday || 0} today`,
      icon: ShoppingCart,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100 dark:bg-purple-900/20',
    },
    {
      title: 'Active Subscriptions',
      value: stats?.activeSubscriptions || 0,
      subtitle: `${stats?.trialSubscriptions || 0} on trial`,
      icon: CreditCard,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100 dark:bg-orange-900/20',
    },
    {
      title: 'Total Users',
      value: stats?.totalUsers || 0,
      subtitle: `${stats?.newUsersToday || 0} new today`,
      icon: Users,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100 dark:bg-indigo-900/20',
    },
    {
      title: 'New Stores Today',
      value: stats?.newStoresToday || 0,
      subtitle: `${stats?.totalStores || 0} total`,
      icon: Store,
      color: 'text-cyan-600',
      bgColor: 'bg-cyan-100 dark:bg-cyan-900/20',
    },
  ];

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="pb-2">
              <div className="h-4 bg-muted rounded w-1/2" />
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-muted rounded w-1/3" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.map((alert) => (
            <Card 
              key={alert.id} 
              className={`border-l-4 ${
                alert.type === 'error' ? 'border-l-destructive bg-destructive/5' :
                alert.type === 'warning' ? 'border-l-amber-500 bg-amber-50 dark:bg-amber-950/20' :
                'border-l-blue-500 bg-blue-50 dark:bg-blue-950/20'
              }`}
            >
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {alert.type === 'error' ? (
                    <XCircle className="h-5 w-5 text-destructive" />
                  ) : alert.type === 'warning' ? (
                    <AlertCircle className="h-5 w-5 text-amber-600" />
                  ) : (
                    <Bell className="h-5 w-5 text-blue-600" />
                  )}
                  <div>
                    <p className="font-medium text-sm">{alert.title}</p>
                    <p className="text-xs text-muted-foreground">{alert.description}</p>
                  </div>
                </div>
                {alert.action && (
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => alert.actionUrl && navigate(alert.actionUrl)}
                  >
                    {alert.action}
                    <ArrowRight className="h-3 w-3 ml-1" />
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Pending Payments Review */}
      {pendingInvoices.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-amber-600" />
                Pending Payments
              </CardTitle>
              <CardDescription>Review submitted payment references from merchants</CardDescription>
            </div>
            <Button variant="outline" onClick={() => navigate('/admin/subscriptions')}>
              View all
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingInvoices.map((invoice) => (
              <div key={invoice.id} className="flex flex-col gap-3 rounded-lg border p-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="font-medium">{invoice.store_name}</p>
                  <p className="text-xs text-muted-foreground">
                    {invoice.invoice_number} • Ref: {invoice.payment_reference}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Submitted {format(new Date(invoice.created_at), 'MMM d, h:mm a')}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">${invoice.amount}</span>
                  <Button
                    size="sm"
                    onClick={() => approvePendingInvoice(invoice.id)}
                    disabled={processingInvoice === invoice.id}
                  >
                    {processingInvoice === invoice.id ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <CheckCircle className="h-3 w-3 mr-1" />
                    )}
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => rejectPendingInvoice(invoice.id)}
                    disabled={processingInvoice === invoice.id}
                  >
                    <XCircle className="h-3 w-3 mr-1" />
                    Reject
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {statCards.map((stat) => (
          <Card key={stat.title} className="hover:shadow-md transition-shadow">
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
              {stat.subtitle && (
                <p className="text-xs text-muted-foreground mt-1">{stat.subtitle}</p>
              )}
              {stat.change && (
                <div className="flex items-center gap-1 mt-1">
                  {stat.trend === 'up' ? (
                    <TrendingUp className="h-3 w-3 text-green-600" />
                  ) : (
                    <TrendingDown className="h-3 w-3 text-red-600" />
                  )}
                  <span className={`text-xs ${stat.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                    {stat.change}
                  </span>
                  <span className="text-xs text-muted-foreground">vs last month</span>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Monthly Revenue Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Monthly Performance</CardTitle>
          <CardDescription>Revenue tracking for {format(new Date(), 'MMMM yyyy')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Monthly Revenue</span>
              <span className="font-semibold">
                ${(stats?.monthlyRevenue || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            </div>
            <Progress value={65} className="h-2" />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>65% of monthly target</span>
              <span>Target: $10,000</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions & Recent Activity */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Activity className="h-5 w-5 text-muted-foreground" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActivity.length > 0 ? (
                recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-center gap-3 text-sm">
                    <div className="h-2 w-2 rounded-full bg-primary" />
                    <div className="flex-1">
                      <p className="font-medium">{activity.action}</p>
                      <p className="text-xs text-muted-foreground">
                        {activity.entity_type} • {format(new Date(activity.created_at), 'MMM d, h:mm a')}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">No recent activity</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="h-5 w-5 text-muted-foreground" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/admin/stores')}>
              <Store className="h-4 w-4 mr-2" />
              View All Stores
            </Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/admin/subscriptions')}>
              <CreditCard className="h-4 w-4 mr-2" />
              Review Subscriptions
            </Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/admin/users')}>
              <Users className="h-4 w-4 mr-2" />
              Manage Users
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
