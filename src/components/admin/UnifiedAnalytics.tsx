// Unified Admin Analytics Dashboard
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Loader2, TrendingUp, TrendingDown, DollarSign, ShoppingCart, Users, 
  Store, Package, ArrowUpRight, ArrowDownRight, RefreshCw, BarChart3,
  PieChart as PieChartIcon, LineChart as LineChartIcon, Calendar
} from 'lucide-react';
import { format, subDays, startOfDay } from 'date-fns';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell, Legend, AreaChart, Area,
  ComposedChart
} from 'recharts';

interface UnifiedStats {
  revenue: { current: number; previous: number; change: number };
  orders: { current: number; previous: number; change: number };
  customers: { current: number; previous: number; change: number };
  stores: { total: number; active: number; trial: number; new: number };
  products: { total: number; new: number };
  avgOrderValue: { current: number; previous: number; change: number };
}

interface DailyData {
  date: string;
  revenue: number;
  orders: number;
  customers: number;
}

interface StorePerformance {
  name: string;
  revenue: number;
  orders: number;
  products: number;
  plan: string;
}

interface SubscriptionBreakdown {
  plan: string;
  count: number;
  color: string;
}

const COLORS = {
  primary: 'hsl(var(--primary))',
  success: '#22c55e',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#3b82f6',
  purple: '#8b5cf6',
  pink: '#ec4899',
};

const PLAN_COLORS: Record<string, string> = {
  starter: '#3b82f6',
  grow: '#8b5cf6',
  business: '#f59e0b',
  enterprise: '#22c55e',
  trial: '#64748b',
};

export function UnifiedAnalytics() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [period, setPeriod] = useState<'7' | '30' | '90'>('30');
  const [stats, setStats] = useState<UnifiedStats | null>(null);
  const [dailyData, setDailyData] = useState<DailyData[]>([]);
  const [topStores, setTopStores] = useState<StorePerformance[]>([]);
  const [subscriptionData, setSubscriptionData] = useState<SubscriptionBreakdown[]>([]);
  const [orderStatusData, setOrderStatusData] = useState<{ status: string; count: number; color: string }[]>([]);

  const fetchAnalytics = async () => {
    setRefreshing(true);
    const days = parseInt(period);
    const startDate = startOfDay(subDays(new Date(), days));
    const prevStartDate = startOfDay(subDays(startDate, days));

    try {
      // Fetch orders for current and previous period
      const [currentOrders, prevOrders] = await Promise.all([
        supabase.from('orders').select('*').gte('created_at', startDate.toISOString()),
        supabase.from('orders').select('*')
          .gte('created_at', prevStartDate.toISOString())
          .lt('created_at', startDate.toISOString()),
      ]);

      const currentOrdersArr = currentOrders.data || [];
      const prevOrdersArr = prevOrders.data || [];

      // Revenue calculations (only paid/confirmed orders)
      const paidStatuses = ['paid', 'confirmed', 'shipped', 'delivered'];
      const currentRevenue = currentOrdersArr
        .filter(o => paidStatuses.includes(o.status))
        .reduce((sum, o) => sum + (o.total || 0), 0);
      const prevRevenue = prevOrdersArr
        .filter(o => paidStatuses.includes(o.status))
        .reduce((sum, o) => sum + (o.total || 0), 0);

      // Fetch customers
      const [currentCustomers, prevCustomers] = await Promise.all([
        supabase.from('customers').select('id', { count: 'exact', head: true })
          .gte('created_at', startDate.toISOString()),
        supabase.from('customers').select('id', { count: 'exact', head: true })
          .gte('created_at', prevStartDate.toISOString())
          .lt('created_at', startDate.toISOString()),
      ]);

      // Fetch stores
      const { data: allStores } = await supabase.from('stores').select('*');
      const stores = allStores || [];
      const activeStores = stores.filter(s => s.subscription_status === 'active').length;
      const trialStores = stores.filter(s => s.subscription_status === 'trial').length;
      const newStores = stores.filter(s => new Date(s.created_at) >= startDate).length;

      // Fetch products
      const { count: totalProducts } = await supabase.from('products').select('*', { count: 'exact', head: true });
      const { count: newProducts } = await supabase.from('products').select('*', { count: 'exact', head: true })
        .gte('created_at', startDate.toISOString());

      // Calculate changes
      const calcChange = (current: number, prev: number) => 
        prev > 0 ? ((current - prev) / prev) * 100 : current > 0 ? 100 : 0;

      // Avg order value
      const currentAOV = currentOrdersArr.length > 0 ? currentRevenue / currentOrdersArr.length : 0;
      const prevAOV = prevOrdersArr.length > 0 ? prevRevenue / prevOrdersArr.length : 0;

      setStats({
        revenue: { current: currentRevenue, previous: prevRevenue, change: calcChange(currentRevenue, prevRevenue) },
        orders: { current: currentOrdersArr.length, previous: prevOrdersArr.length, change: calcChange(currentOrdersArr.length, prevOrdersArr.length) },
        customers: { current: currentCustomers.count || 0, previous: prevCustomers.count || 0, change: calcChange(currentCustomers.count || 0, prevCustomers.count || 0) },
        stores: { total: stores.length, active: activeStores, trial: trialStores, new: newStores },
        products: { total: totalProducts || 0, new: newProducts || 0 },
        avgOrderValue: { current: currentAOV, previous: prevAOV, change: calcChange(currentAOV, prevAOV) },
      });

      // Daily data for charts
      const dailyMap: Record<string, DailyData> = {};
      for (let i = 0; i < days; i++) {
        const date = format(subDays(new Date(), i), 'yyyy-MM-dd');
        dailyMap[date] = { date, revenue: 0, orders: 0, customers: 0 };
      }

      currentOrdersArr.forEach(order => {
        const date = format(new Date(order.created_at), 'yyyy-MM-dd');
        if (dailyMap[date]) {
          dailyMap[date].orders++;
          if (paidStatuses.includes(order.status)) {
            dailyMap[date].revenue += order.total || 0;
          }
        }
      });

      const { data: customersData } = await supabase.from('customers')
        .select('created_at')
        .gte('created_at', startDate.toISOString());
      
      (customersData || []).forEach(c => {
        const date = format(new Date(c.created_at), 'yyyy-MM-dd');
        if (dailyMap[date]) {
          dailyMap[date].customers++;
        }
      });

      setDailyData(Object.values(dailyMap).reverse());

      // Top stores by revenue
      const storeStats: Record<string, StorePerformance> = {};
      stores.forEach(s => {
        storeStats[s.id] = { name: s.name, revenue: 0, orders: 0, products: 0, plan: s.subscription_plan || 'starter' };
      });

      currentOrdersArr.forEach(order => {
        if (storeStats[order.store_id]) {
          storeStats[order.store_id].orders++;
          if (paidStatuses.includes(order.status)) {
            storeStats[order.store_id].revenue += order.total || 0;
          }
        }
      });

      const { data: productsData } = await supabase.from('products').select('store_id');
      (productsData || []).forEach(p => {
        if (storeStats[p.store_id]) {
          storeStats[p.store_id].products++;
        }
      });

      setTopStores(
        Object.values(storeStats)
          .sort((a, b) => b.revenue - a.revenue)
          .slice(0, 10)
      );

      // Subscription breakdown
      const planCounts: Record<string, number> = { starter: 0, grow: 0, business: 0, enterprise: 0 };
      stores.forEach(s => {
        const plan = s.subscription_plan || 'starter';
        planCounts[plan] = (planCounts[plan] || 0) + 1;
      });
      setSubscriptionData(
        Object.entries(planCounts)
          .filter(([_, count]) => count > 0)
          .map(([plan, count]) => ({ plan, count, color: PLAN_COLORS[plan] || '#64748b' }))
      );

      // Order status breakdown
      const statusCounts: Record<string, number> = {};
      currentOrdersArr.forEach(o => {
        statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
      });
      const statusColors: Record<string, string> = {
        pending: '#f59e0b',
        confirmed: '#3b82f6',
        shipped: '#8b5cf6',
        delivered: '#22c55e',
        cancelled: '#ef4444',
      };
      setOrderStatusData(
        Object.entries(statusCounts).map(([status, count]) => ({
          status: status.charAt(0).toUpperCase() + status.slice(1),
          count,
          color: statusColors[status] || '#64748b',
        }))
      );

    } catch (error) {
      console.error('Analytics fetch error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  const formatChange = (change: number, invert = false) => {
    const isPositive = invert ? change < 0 : change >= 0;
    return (
      <span className={`flex items-center text-xs font-medium ${isPositive ? 'text-emerald-600' : 'text-red-500'}`}>
        {isPositive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
        {Math.abs(change).toFixed(1)}%
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-primary" />
            Platform Analytics
          </h1>
          <p className="text-muted-foreground">Comprehensive overview of platform performance</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={period} onValueChange={(v) => setPeriod(v as typeof period)}>
            <SelectTrigger className="w-[140px]">
              <Calendar className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" onClick={fetchAnalytics} disabled={refreshing}>
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100/50 dark:from-emerald-950/30 dark:to-emerald-900/20 border-emerald-200 dark:border-emerald-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Total Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-900 dark:text-emerald-100">
              ${stats?.revenue.current.toLocaleString()}
            </div>
            <div className="flex items-center gap-2 mt-1">
              {formatChange(stats?.revenue.change || 0)}
              <span className="text-xs text-muted-foreground">vs previous period</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/30 dark:to-blue-900/20 border-blue-200 dark:border-blue-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-blue-700 dark:text-blue-300 flex items-center gap-2">
              <ShoppingCart className="h-4 w-4" />
              Total Orders
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-900 dark:text-blue-100">
              {stats?.orders.current.toLocaleString()}
            </div>
            <div className="flex items-center gap-2 mt-1">
              {formatChange(stats?.orders.change || 0)}
              <span className="text-xs text-muted-foreground">vs previous period</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-950/30 dark:to-purple-900/20 border-purple-200 dark:border-purple-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-purple-700 dark:text-purple-300 flex items-center gap-2">
              <Users className="h-4 w-4" />
              New Customers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-900 dark:text-purple-100">
              {stats?.customers.current.toLocaleString()}
            </div>
            <div className="flex items-center gap-2 mt-1">
              {formatChange(stats?.customers.change || 0)}
              <span className="text-xs text-muted-foreground">vs previous period</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-950/30 dark:to-amber-900/20 border-amber-200 dark:border-amber-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-amber-700 dark:text-amber-300 flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Avg Order Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-900 dark:text-amber-100">
              ${stats?.avgOrderValue.current.toFixed(2)}
            </div>
            <div className="flex items-center gap-2 mt-1">
              {formatChange(stats?.avgOrderValue.change || 0)}
              <span className="text-xs text-muted-foreground">vs previous period</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Secondary Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-primary/10">
                <Store className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats?.stores.total}</p>
                <p className="text-xs text-muted-foreground">Total Stores</p>
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              <Badge variant="secondary" className="text-xs">{stats?.stores.active} active</Badge>
              <Badge variant="outline" className="text-xs">{stats?.stores.trial} trial</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-900/30">
                <Store className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats?.stores.new}</p>
                <p className="text-xs text-muted-foreground">New Stores</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-blue-100 dark:bg-blue-900/30">
                <Package className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats?.products.total.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Total Products</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-purple-100 dark:bg-purple-900/30">
                <Package className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats?.products.new}</p>
                <p className="text-xs text-muted-foreground">New Products</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Revenue & Orders Trend */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LineChartIcon className="h-5 w-5 text-primary" />
              Revenue & Orders Trend
            </CardTitle>
            <CardDescription>Daily performance over the selected period</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={dailyData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(d) => format(new Date(d), 'MMM d')}
                    className="text-xs"
                  />
                  <YAxis yAxisId="left" className="text-xs" />
                  <YAxis yAxisId="right" orientation="right" className="text-xs" />
                  <Tooltip 
                    labelFormatter={(d) => format(new Date(d), 'MMM d, yyyy')}
                    formatter={(value: number, name: string) => [
                      name === 'revenue' ? `$${value.toLocaleString()}` : value,
                      name === 'revenue' ? 'Revenue' : 'Orders'
                    ]}
                  />
                  <Legend />
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey="revenue"
                    fill="hsl(var(--primary) / 0.1)"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    name="Revenue"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="orders"
                    stroke="#8b5cf6"
                    strokeWidth={2}
                    dot={false}
                    name="Orders"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Subscription Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChartIcon className="h-5 w-5 text-primary" />
              Subscription Plans
            </CardTitle>
            <CardDescription>Distribution by plan type</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={subscriptionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="count"
                    label={({ plan, count }) => `${plan}: ${count}`}
                  >
                    {subscriptionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Order Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-primary" />
              Order Status Distribution
            </CardTitle>
            <CardDescription>Current period order breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={orderStatusData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis type="number" className="text-xs" />
                  <YAxis dataKey="status" type="category" width={80} className="text-xs" />
                  <Tooltip />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                    {orderStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Stores */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Store className="h-5 w-5 text-primary" />
            Top Performing Stores
          </CardTitle>
          <CardDescription>Ranked by revenue in the selected period</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topStores.slice(0, 8)}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="name" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip 
                  formatter={(value: number, name: string) => [
                    name === 'revenue' ? `$${value.toLocaleString()}` : value,
                    name === 'revenue' ? 'Revenue' : name === 'orders' ? 'Orders' : 'Products'
                  ]}
                />
                <Legend />
                <Bar dataKey="revenue" fill="hsl(var(--primary))" name="Revenue" radius={[4, 4, 0, 0]} />
                <Bar dataKey="orders" fill="#8b5cf6" name="Orders" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
