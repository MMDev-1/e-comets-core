import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  TrendingUp, Eye, ShoppingCart, Users, 
  MousePointerClick, Clock, ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface AnalyticsData {
  totalOrders: number;
  totalRevenue: number;
  newCustomers: number;
  newStores: number;
  activeTrials: number;
  activeSubscriptions: number;
  periodComparison: {
    ordersChange: number;
    revenueChange: number;
    customersChange: number;
  };
}

interface DailyStats {
  date: string;
  orders: number;
  revenue: number;
}

export function AdminPlatformAnalytics() {
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    totalOrders: 0,
    totalRevenue: 0,
    newCustomers: 0,
    newStores: 0,
    activeTrials: 0,
    activeSubscriptions: 0,
    periodComparison: {
      ordersChange: 0,
      revenueChange: 0,
      customersChange: 0,
    },
  });
  const [dailyStats, setDailyStats] = useState<DailyStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<'7d' | '30d' | '90d'>('7d');

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  const fetchAnalytics = async () => {
    setLoading(true);
    
    const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
    const startDate = startOfDay(subDays(new Date(), days));
    const prevStartDate = startOfDay(subDays(startDate, days));

    try {
      // Current period orders
      const { data: orders } = await supabase
        .from('orders')
        .select('id, total, created_at')
        .gte('created_at', startDate.toISOString());

      const ordersArray = orders || [];
      const totalOrders = ordersArray.length;
      const totalRevenue = ordersArray.reduce((sum, o) => sum + (o.total || 0), 0);

      // Previous period for comparison
      const { data: prevOrders } = await supabase
        .from('orders')
        .select('id, total')
        .gte('created_at', prevStartDate.toISOString())
        .lt('created_at', startDate.toISOString());

      const prevOrdersArray = prevOrders || [];
      const prevTotalOrders = prevOrdersArray.length;
      const prevTotalRevenue = prevOrdersArray.reduce((sum, o) => sum + (o.total || 0), 0);

      // New customers
      const { count: newCustomers } = await supabase
        .from('customers')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', startDate.toISOString());

      const { count: prevNewCustomers } = await supabase
        .from('customers')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', prevStartDate.toISOString())
        .lt('created_at', startDate.toISOString());

      // New stores
      const { count: newStores } = await supabase
        .from('stores')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', startDate.toISOString());

      // Subscription stats
      const { data: stores } = await supabase
        .from('stores')
        .select('subscription_status');

      const storesArray = stores || [];
      const activeTrials = storesArray.filter(s => s.subscription_status === 'trial').length;
      const activeSubscriptions = storesArray.filter(s => s.subscription_status === 'active').length;

      // Calculate changes
      const ordersChange = prevTotalOrders > 0 
        ? ((totalOrders - prevTotalOrders) / prevTotalOrders) * 100 
        : totalOrders > 0 ? 100 : 0;
      const revenueChange = prevTotalRevenue > 0 
        ? ((totalRevenue - prevTotalRevenue) / prevTotalRevenue) * 100 
        : totalRevenue > 0 ? 100 : 0;
      const customersChange = (prevNewCustomers || 0) > 0 
        ? (((newCustomers || 0) - (prevNewCustomers || 0)) / (prevNewCustomers || 1)) * 100 
        : (newCustomers || 0) > 0 ? 100 : 0;

      // Daily stats for chart
      const dailyMap: Record<string, { orders: number; revenue: number }> = {};
      ordersArray.forEach(o => {
        const day = format(new Date(o.created_at), 'yyyy-MM-dd');
        if (!dailyMap[day]) dailyMap[day] = { orders: 0, revenue: 0 };
        dailyMap[day].orders++;
        dailyMap[day].revenue += o.total || 0;
      });

      const daily = Array.from({ length: days }, (_, i) => {
        const date = format(subDays(new Date(), days - 1 - i), 'yyyy-MM-dd');
        return {
          date,
          orders: dailyMap[date]?.orders || 0,
          revenue: dailyMap[date]?.revenue || 0,
        };
      });

      setAnalytics({
        totalOrders,
        totalRevenue,
        newCustomers: newCustomers || 0,
        newStores: newStores || 0,
        activeTrials,
        activeSubscriptions,
        periodComparison: {
          ordersChange,
          revenueChange,
          customersChange,
        },
      });
      setDailyStats(daily);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatChange = (change: number) => {
    const isPositive = change >= 0;
    return (
      <span className={`flex items-center text-xs font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
        {isPositive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
        {Math.abs(change).toFixed(1)}%
      </span>
    );
  };

  const stats = [
    {
      title: 'Total Orders',
      value: analytics.totalOrders,
      icon: ShoppingCart,
      change: analytics.periodComparison.ordersChange,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Total Revenue',
      value: `$${analytics.totalRevenue.toLocaleString()}`,
      icon: TrendingUp,
      change: analytics.periodComparison.revenueChange,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'New Customers',
      value: analytics.newCustomers,
      icon: Users,
      change: analytics.periodComparison.customersChange,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
    {
      title: 'New Stores',
      value: analytics.newStores,
      icon: Eye,
      color: 'text-amber-600',
      bgColor: 'bg-amber-100',
    },
  ];

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map(i => (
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
    );
  }

  return (
    <div className="space-y-6">
      {/* Period Selector */}
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Platform Analytics</h3>
        <Tabs value={period} onValueChange={(v) => setPeriod(v as typeof period)}>
          <TabsList className="h-8">
            <TabsTrigger value="7d" className="text-xs px-3">7 Days</TabsTrigger>
            <TabsTrigger value="30d" className="text-xs px-3">30 Days</TabsTrigger>
            <TabsTrigger value="90d" className="text-xs px-3">90 Days</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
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
              {stat.change !== undefined && (
                <div className="flex items-center gap-1 mt-1">
                  {formatChange(stat.change)}
                  <span className="text-xs text-muted-foreground">vs previous period</span>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Subscription Overview */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Subscription Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Active Subscriptions</span>
              <span className="font-semibold text-green-600">{analytics.activeSubscriptions}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Active Trials</span>
              <span className="font-semibold text-blue-600">{analytics.activeTrials}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Conversion Rate</span>
              <span className="font-semibold">
                {analytics.activeTrials + analytics.activeSubscriptions > 0
                  ? ((analytics.activeSubscriptions / (analytics.activeTrials + analytics.activeSubscriptions)) * 100).toFixed(1)
                  : 0}%
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Daily Orders Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[120px] flex items-end gap-1">
              {dailyStats.slice(-14).map((day, i) => {
                const maxOrders = Math.max(...dailyStats.map(d => d.orders), 1);
                const height = (day.orders / maxOrders) * 100;
                return (
                  <div
                    key={day.date}
                    className="flex-1 bg-primary/20 hover:bg-primary/40 transition-colors rounded-t cursor-pointer group relative"
                    style={{ height: `${Math.max(height, 4)}%` }}
                    title={`${format(new Date(day.date), 'MMM d')}: ${day.orders} orders`}
                  >
                    <div className="hidden group-hover:block absolute -top-8 left-1/2 -translate-x-1/2 bg-foreground text-background text-xs px-2 py-1 rounded whitespace-nowrap z-10">
                      {day.orders} orders
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between mt-2 text-xs text-muted-foreground">
              <span>{format(subDays(new Date(), 13), 'MMM d')}</span>
              <span>{format(new Date(), 'MMM d')}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
