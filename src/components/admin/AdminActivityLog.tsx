import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Activity, 
  Search, 
  Loader2,
  ShoppingCart,
  Users,
  Store,
  Package
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';

interface ActivityItem {
  id: string;
  type: 'order' | 'store' | 'customer' | 'product';
  action: string;
  details: string;
  timestamp: string;
  store_name?: string;
}

export function AdminActivityLog() {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchActivities();
  }, []);

  async function fetchActivities() {
    setLoading(true);
    const activityList: ActivityItem[] = [];

    // Get recent orders
    const { data: orders } = await (supabase as any)
      .from('orders')
      .select('id, order_number, status, created_at, total, store_id')
      .order('created_at', { ascending: false })
      .limit(20);

    if (orders) {
      for (const order of orders) {
        const { data: store } = await (supabase as any)
          .from('stores')
          .select('name')
          .eq('id', order.store_id)
          .maybeSingle();

        activityList.push({
          id: `order-${order.id}`,
          type: 'order',
          action: `Order ${order.order_number} - ${order.status}`,
          details: `$${order.total.toFixed(2)}`,
          timestamp: order.created_at,
          store_name: store?.name || undefined,
        });
      }
    }

    // Get recent stores
    const { data: stores } = await (supabase as any)
      .from('stores')
      .select('id, name, created_at, subscription_status')
      .order('created_at', { ascending: false })
      .limit(10);

    if (stores) {
      for (const store of stores) {
        activityList.push({
          id: `store-${store.id}`,
          type: 'store',
          action: `Store created: ${store.name}`,
          details: `Status: ${store.subscription_status}`,
          timestamp: store.created_at,
          store_name: store.name,
        });
      }
    }

    // Get recent customers
    const { data: customers } = await (supabase as any)
      .from('customers')
      .select('id, email, created_at, store_id')
      .order('created_at', { ascending: false })
      .limit(10);

    if (customers) {
      for (const customer of customers) {
        const { data: store } = await (supabase as any)
          .from('stores')
          .select('name')
          .eq('id', customer.store_id)
          .maybeSingle();

        activityList.push({
          id: `customer-${customer.id}`,
          type: 'customer',
          action: `New customer registered`,
          details: customer.email,
          timestamp: customer.created_at,
          store_name: store?.name || undefined,
        });
      }
    }

    // Get recent products
    const { data: products } = await (supabase as any)
      .from('products')
      .select('id, name, created_at, store_id')
      .order('created_at', { ascending: false })
      .limit(10);

    if (products) {
      for (const product of products) {
        const { data: store } = await (supabase as any)
          .from('stores')
          .select('name')
          .eq('id', product.store_id)
          .maybeSingle();

        activityList.push({
          id: `product-${product.id}`,
          type: 'product',
          action: `Product added: ${product.name}`,
          details: '',
          timestamp: product.created_at,
          store_name: store?.name || undefined,
        });
      }
    }

    // Sort by timestamp
    activityList.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    setActivities(activityList.slice(0, 50));
    setLoading(false);
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'order':
        return <ShoppingCart className="h-4 w-4 text-muted-foreground" />;
      case 'store':
        return <Store className="h-4 w-4 text-muted-foreground" />;
      case 'customer':
        return <Users className="h-4 w-4 text-muted-foreground" />;
      case 'product':
        return <Package className="h-4 w-4 text-muted-foreground" />;
      default:
        return <Activity className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'order':
        return <Badge variant="secondary">Order</Badge>;
      case 'store':
        return <Badge variant="secondary">Store</Badge>;
      case 'customer':
        return <Badge variant="secondary">Customer</Badge>;
      case 'product':
        return <Badge variant="secondary">Product</Badge>;
      default:
        return <Badge variant="secondary">{type}</Badge>;
    }
  };

  const filteredActivities = activities.filter(activity =>
    activity.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
    activity.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
    activity.store_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Activity className="h-6 w-6 text-muted-foreground" />
          Activity Log
        </h2>
        <p className="text-muted-foreground">Recent platform activity across all stores</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-muted">
                <ShoppingCart className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {activities.filter(a => a.type === 'order').length}
                </div>
                <p className="text-sm text-muted-foreground">Recent Orders</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-muted">
                <Store className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {activities.filter(a => a.type === 'store').length}
                </div>
                <p className="text-sm text-muted-foreground">New Stores</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-muted">
                <Users className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {activities.filter(a => a.type === 'customer').length}
                </div>
                <p className="text-sm text-muted-foreground">New Customers</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-muted">
                <Package className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {activities.filter(a => a.type === 'product').length}
                </div>
                <p className="text-sm text-muted-foreground">New Products</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Activity Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Platform-wide activity feed</CardDescription>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search activity..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 w-64"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Activity</TableHead>
                <TableHead>Store</TableHead>
                <TableHead>Details</TableHead>
                <TableHead>Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredActivities.map((activity) => (
                <TableRow key={activity.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getActivityIcon(activity.type)}
                      {getTypeBadge(activity.type)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium">{activity.action}</p>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm text-muted-foreground">{activity.store_name || '-'}</p>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm">{activity.details || '-'}</p>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="text-sm">{formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(activity.timestamp), 'MMM d, h:mm a')}
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredActivities.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No activity found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
