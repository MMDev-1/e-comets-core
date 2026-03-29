// Admin Analytics Panel - Platform Metrics
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, Legend, AreaChart, Area
} from 'recharts';
import { 
  TrendingUp, DollarSign, ShoppingCart, Users, Store, Globe, 
  Monitor, Smartphone, Tablet, Loader2
} from 'lucide-react';
import { format, subDays, eachDayOfInterval } from 'date-fns';
import { isLaravelAuthEnabled, laravelApiJson } from '@/lib/laravelApi';

const COLORS = ['hsl(var(--primary))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

interface ChartData {
  date: string;
  orders: number;
  revenue: number;
  customers: number;
}

export function AdminAnalyticsPanel() {
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30');
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [planDistribution, setPlanDistribution] = useState<{ name: string; value: number }[]>([]);
  const [topStores, setTopStores] = useState<{ name: string; revenue: number; orders: number }[]>([]);

  useEffect(() => {
    fetchAnalytics();
  }, [dateRange]);

  async function fetchAnalytics() {
    setLoading(true);
    const days = parseInt(dateRange);
    const startDate = subDays(new Date(), days);
    const dateInterval = eachDayOfInterval({ start: startDate, end: new Date() });

    if (isLaravelAuthEnabled()) {
      try {
        const [summaryRes, timeseriesRes] = await Promise.all([
          laravelApiJson<{
            data: {
              plan_distribution: Array<{ plan: string; count: number }>;
              top_stores: Array<{ name: string; revenue: number; orders: number }>;
            };
          }>(`/api/v1/admin/analytics/summary?days=${days}`),
          laravelApiJson<{
            data: Array<{ date: string; orders: number; revenue: number }>;
          }>(`/api/v1/admin/analytics/orders-timeseries?days=${days}`),
        ]);

        // Build chart data aligned to date interval
        const tsMap = new Map(timeseriesRes.data.map(d => [d.date, d]));
        const dataByDate = dateInterval.map(date => {
          const key = format(date, 'yyyy-MM-dd');
          const ts = tsMap.get(key);
          return {
            date: format(date, 'MMM d'),
            orders: ts?.orders ?? 0,
            revenue: ts?.revenue ?? 0,
            customers: 0,
          };
        });
        setChartData(dataByDate);

        setPlanDistribution(
          (summaryRes.data.plan_distribution || []).map(p => ({
            name: p.plan.charAt(0).toUpperCase() + p.plan.slice(1),
            value: p.count,
          }))
        );
        setTopStores(summaryRes.data.top_stores || []);
      } catch {
        // fall through with empty data
      }
      setLoading(false);
      return;
    }

    // Fetch orders for the period
    const { data: orders } = await supabase
      .from('orders')
      .select('created_at, total, store_id')
      .gte('created_at', startDate.toISOString());

    // Build chart data
    const dataByDate = dateInterval.map(date => {
      const dateStr = format(date, 'yyyy-MM-dd');
      const dayOrders = orders?.filter(o =>
        format(new Date(o.created_at), 'yyyy-MM-dd') === dateStr
      ) || [];

      return {
        date: format(date, 'MMM d'),
        orders: dayOrders.length,
        revenue: dayOrders.reduce((sum, o) => sum + (o.total || 0), 0),
        customers: 0,
      };
    });

    setChartData(dataByDate);

    // Fetch plan distribution
    const { data: stores } = await supabase.from('stores').select('subscription_plan');
    const planCounts: Record<string, number> = {};
    stores?.forEach(s => {
      const plan = s.subscription_plan || 'starter';
      planCounts[plan] = (planCounts[plan] || 0) + 1;
    });
    setPlanDistribution(Object.entries(planCounts).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value
    })));

    // Fetch top stores by revenue
    const storeRevenue: Record<string, { name: string; revenue: number; orders: number }> = {};
    for (const order of orders || []) {
      if (!storeRevenue[order.store_id]) {
        const { data: store } = await supabase
          .from('stores')
          .select('name')
          .eq('id', order.store_id)
          .maybeSingle();
        storeRevenue[order.store_id] = {
          name: store?.name || 'Unknown',
          revenue: 0,
          orders: 0
        };
      }
      storeRevenue[order.store_id].revenue += order.total || 0;
      storeRevenue[order.store_id].orders += 1;
    }

    const sortedStores = Object.values(storeRevenue)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
    setTopStores(sortedStores);

    setLoading(false);
  }

  const totalRevenue = chartData.reduce((sum, d) => sum + d.revenue, 0);
  const totalOrders = chartData.reduce((sum, d) => sum + d.orders, 0);
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Date Range Selector */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Platform Analytics</h2>
          <p className="text-sm text-muted-foreground">Revenue and growth metrics</p>
        </div>
        <Select value={dateRange} onValueChange={setDateRange}>
          <SelectTrigger className="w-[140px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Last 7 days</SelectItem>
            <SelectItem value="30">Last 30 days</SelectItem>
            <SelectItem value="90">Last 90 days</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 0 })}</p>
                <p className="text-xs text-muted-foreground">Total Revenue</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
                <ShoppingCart className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalOrders}</p>
                <p className="text-xs text-muted-foreground">Total Orders</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-purple-100 dark:bg-purple-900/20 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">${avgOrderValue.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground">Avg Order Value</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-amber-100 dark:bg-amber-900/20 flex items-center justify-center">
                <Store className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{planDistribution.reduce((sum, p) => sum + p.value, 0)}</p>
                <p className="text-xs text-muted-foreground">Active Stores</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Revenue Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="date" className="text-xs" />
                <YAxis className="text-xs" tickFormatter={(v) => `$${v}`} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--background))', 
                    border: '1px solid hsl(var(--border))' 
                  }}
                  formatter={(value: number) => [`$${value.toFixed(2)}`, 'Revenue']}
                />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="hsl(var(--primary))" 
                  fillOpacity={1}
                  fill="url(#colorRevenue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Orders Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Orders Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="date" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--background))', 
                    border: '1px solid hsl(var(--border))' 
                  }}
                />
                <Bar dataKey="orders" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Plan Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Plan Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={planDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {planDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Stores */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Top Stores by Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topStores.length > 0 ? (
                topStores.map((store, index) => (
                  <div key={store.name} className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-semibold">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{store.name}</p>
                      <p className="text-xs text-muted-foreground">{store.orders} orders</p>
                    </div>
                    <p className="font-semibold">${store.revenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">No data available</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
