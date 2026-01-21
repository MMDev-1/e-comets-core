import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  Loader2, TrendingUp, DollarSign, ShoppingCart, Users, Package, 
  Store, ArrowUp, ArrowDown, BarChart3
} from 'lucide-react';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

interface StoreStats {
  id: string;
  name: string;
  slug: string;
  total_revenue: number;
  total_orders: number;
  total_products: number;
  total_customers: number;
  subscription_plan: string;
  created_at: string;
}

interface PlatformStats {
  total_revenue: number;
  total_orders: number;
  total_products: number;
  total_customers: number;
  total_stores: number;
  daily_revenue: { date: string; revenue: number; orders: number }[];
  revenue_by_store: { name: string; revenue: number }[];
  orders_by_status: { status: string; count: number }[];
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7c43', '#a855f7', '#06b6d4'];

export function AdminStoreAnalytics() {
  const [loading, setLoading] = useState(true);
  const [stores, setStores] = useState<StoreStats[]>([]);
  const [platformStats, setPlatformStats] = useState<PlatformStats | null>(null);
  const [dateRange, setDateRange] = useState('30');

  useEffect(() => {
    fetchAnalytics();
  }, [dateRange]);

  async function fetchAnalytics() {
    setLoading(true);
    const days = parseInt(dateRange);
    const startDate = startOfDay(subDays(new Date(), days));

    // Fetch all stores with stats
    const { data: storesData } = await supabase
      .from('stores')
      .select('id, name, slug, subscription_plan, created_at')
      .order('created_at', { ascending: false });

    if (!storesData) {
      setLoading(false);
      return;
    }

    // Fetch orders for all stores
    const { data: ordersData } = await supabase
      .from('orders')
      .select('store_id, total, status, created_at')
      .gte('created_at', startDate.toISOString());

    // Fetch products count per store
    const { data: productsData } = await supabase
      .from('products')
      .select('store_id');

    // Fetch customers count per store
    const { data: customersData } = await supabase
      .from('customers')
      .select('store_id');

    // Calculate store stats
    const storeStats: StoreStats[] = storesData.map(store => {
      const storeOrders = ordersData?.filter(o => o.store_id === store.id) || [];
      const paidOrders = storeOrders.filter(o => o.status === 'delivered' || o.status === 'shipped' || o.status === 'confirmed');
      const storeProducts = productsData?.filter(p => p.store_id === store.id) || [];
      const storeCustomers = customersData?.filter(c => c.store_id === store.id) || [];

      return {
        ...store,
        total_revenue: paidOrders.reduce((sum, o) => sum + Number(o.total || 0), 0),
        total_orders: storeOrders.length,
        total_products: storeProducts.length,
        total_customers: storeCustomers.length
      };
    });

    setStores(storeStats);

    // Calculate platform-wide stats
    const allOrders = ordersData || [];
    const paidOrders = allOrders.filter(o => o.status === 'delivered' || o.status === 'shipped' || o.status === 'confirmed');
    
    // Daily revenue
    const dailyData: { [key: string]: { revenue: number; orders: number } } = {};
    for (let i = 0; i < days; i++) {
      const date = format(subDays(new Date(), i), 'yyyy-MM-dd');
      dailyData[date] = { revenue: 0, orders: 0 };
    }
    
    allOrders.forEach(order => {
      const date = format(new Date(order.created_at), 'yyyy-MM-dd');
      if (dailyData[date]) {
        dailyData[date].orders++;
        if (['paid', 'delivered', 'shipped'].includes(order.status)) {
          dailyData[date].revenue += Number(order.total || 0);
        }
      }
    });

    const dailyRevenue = Object.entries(dailyData)
      .map(([date, data]) => ({ date, ...data }))
      .reverse();

    // Revenue by store (top 6)
    const revenueByStore = storeStats
      .sort((a, b) => b.total_revenue - a.total_revenue)
      .slice(0, 6)
      .map(s => ({ name: s.name.slice(0, 15), revenue: s.total_revenue }));

    // Orders by status
    const statusCounts: { [key: string]: number } = {};
    allOrders.forEach(order => {
      statusCounts[order.status] = (statusCounts[order.status] || 0) + 1;
    });
    const ordersByStatus = Object.entries(statusCounts).map(([status, count]) => ({ status, count }));

    setPlatformStats({
      total_revenue: paidOrders.reduce((sum, o) => sum + Number(o.total || 0), 0),
      total_orders: allOrders.length,
      total_products: productsData?.length || 0,
      total_customers: customersData?.length || 0,
      total_stores: storesData.length,
      daily_revenue: dailyRevenue,
      revenue_by_store: revenueByStore,
      orders_by_status: ordersByStatus
    });

    setLoading(false);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!platformStats) {
    return <div className="text-center py-12 text-muted-foreground">No data available</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-muted-foreground" />
            Platform Analytics
          </h2>
          <p className="text-muted-foreground">Overview of all stores performance</p>
        </div>
        <Select value={dateRange} onValueChange={setDateRange}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Last 7 days</SelectItem>
            <SelectItem value="30">Last 30 days</SelectItem>
            <SelectItem value="90">Last 90 days</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Platform Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900">
                <DollarSign className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">${platformStats.total_revenue.toLocaleString()}</div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900">
                <ShoppingCart className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{platformStats.total_orders}</div>
                <p className="text-sm text-muted-foreground">Total Orders</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900">
                <Store className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{platformStats.total_stores}</div>
                <p className="text-sm text-muted-foreground">Active Stores</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900">
                <Package className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{platformStats.total_products}</div>
                <p className="text-sm text-muted-foreground">Products Listed</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-cyan-100 dark:bg-cyan-900">
                <Users className="h-5 w-5 text-cyan-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{platformStats.total_customers}</div>
                <p className="text-sm text-muted-foreground">Customers</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Revenue Trend
            </CardTitle>
            <CardDescription>Daily revenue across all stores</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={platformStats.daily_revenue}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={(value) => format(new Date(value), 'MMM d')}
                  tick={{ fontSize: 12 }}
                />
                <YAxis tickFormatter={(value) => `$${value}`} />
                <Tooltip 
                  formatter={(value: number) => [`$${value.toLocaleString()}`, 'Revenue']}
                  labelFormatter={(label) => format(new Date(label), 'MMM d, yyyy')}
                />
                <Line 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Orders by Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Orders by Status
            </CardTitle>
            <CardDescription>Distribution of order statuses</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={platformStats.orders_by_status}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="count"
                  nameKey="status"
                  label={({ status, percent }) => `${status} ${(percent * 100).toFixed(0)}%`}
                >
                  {platformStats.orders_by_status.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top Stores by Revenue */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Store className="h-5 w-5" />
            Top Stores by Revenue
          </CardTitle>
          <CardDescription>Best performing stores</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={platformStats.revenue_by_store}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tickFormatter={(value) => `$${value}`} />
              <Tooltip formatter={(value: number) => [`$${value.toLocaleString()}`, 'Revenue']} />
              <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Store Performance Table */}
      <Card>
        <CardHeader>
          <CardTitle>Store Performance</CardTitle>
          <CardDescription>Detailed metrics for each store</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium">Store</th>
                  <th className="text-right py-3 px-4 font-medium">Revenue</th>
                  <th className="text-right py-3 px-4 font-medium">Orders</th>
                  <th className="text-right py-3 px-4 font-medium">Products</th>
                  <th className="text-right py-3 px-4 font-medium">Customers</th>
                  <th className="text-left py-3 px-4 font-medium">Plan</th>
                </tr>
              </thead>
              <tbody>
                {stores.slice(0, 10).map((store) => (
                  <tr key={store.id} className="border-b hover:bg-muted/50">
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium">{store.name}</p>
                        <p className="text-xs text-muted-foreground">/{store.slug}</p>
                      </div>
                    </td>
                    <td className="text-right py-3 px-4 font-medium">
                      ${store.total_revenue.toLocaleString()}
                    </td>
                    <td className="text-right py-3 px-4">{store.total_orders}</td>
                    <td className="text-right py-3 px-4">{store.total_products}</td>
                    <td className="text-right py-3 px-4">{store.total_customers}</td>
                    <td className="py-3 px-4">
                      <Badge variant={store.subscription_plan === 'enterprise' ? 'default' : 'secondary'}>
                        {store.subscription_plan}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
