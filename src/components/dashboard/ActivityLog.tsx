import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useStore } from '@/hooks/useStore';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Activity, 
  ShoppingCart, 
  Package, 
  Users, 
  Tag, 
  Settings, 
  Search,
  Filter,
  RefreshCw,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ChevronRight,
  Calendar,
  Download,
  Eye,
  UserPlus,
  Edit,
  Trash2,
  Truck,
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
  Boxes,
  Percent
} from 'lucide-react';
import { format, formatDistanceToNow, subDays, isToday, isYesterday } from 'date-fns';

interface ActivityItem {
  id: string;
  type: 'order' | 'product' | 'customer' | 'inventory' | 'discount' | 'settings' | 'staff';
  action: string;
  description: string;
  details?: string;
  timestamp: string;
  actor?: string;
  status?: 'success' | 'warning' | 'error' | 'info';
  metadata?: Record<string, any>;
}

const typeConfig = {
  order: { icon: ShoppingCart, color: 'text-muted-foreground', bg: 'bg-muted' },
  product: { icon: Package, color: 'text-muted-foreground', bg: 'bg-muted' },
  customer: { icon: Users, color: 'text-muted-foreground', bg: 'bg-muted' },
  inventory: { icon: Boxes, color: 'text-muted-foreground', bg: 'bg-muted' },
  discount: { icon: Percent, color: 'text-muted-foreground', bg: 'bg-muted' },
  settings: { icon: Settings, color: 'text-muted-foreground', bg: 'bg-muted' },
  staff: { icon: UserPlus, color: 'text-muted-foreground', bg: 'bg-muted' },
};

const actionIcons: Record<string, React.ElementType> = {
  created: CheckCircle2,
  updated: Edit,
  deleted: Trash2,
  shipped: Truck,
  paid: CreditCard,
  viewed: Eye,
  stock_in: ArrowUpRight,
  stock_out: ArrowDownRight,
};

export function ActivityLog() {
  const { store } = useStore();
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('7days');

  useEffect(() => {
    if (store?.id) {
      fetchActivities();
    }
  }, [store?.id, dateFilter]);

  const fetchActivities = async () => {
    if (!store?.id) return;
    setLoading(true);

    try {
      const daysToFetch = dateFilter === '24hours' ? 1 : dateFilter === '7days' ? 7 : dateFilter === '30days' ? 30 : 90;
      const startDate = subDays(new Date(), daysToFetch).toISOString();

      // Fetch orders
      const { data: orders } = await supabase
        .from('orders')
        .select('id, order_number, status, total, customer_id, created_at, updated_at')
        .eq('store_id', store.id)
        .gte('created_at', startDate)
        .order('created_at', { ascending: false })
        .limit(50);

      // Fetch products
      const { data: products } = await supabase
        .from('products')
        .select('id, name, created_at, updated_at, is_active')
        .eq('store_id', store.id)
        .gte('updated_at', startDate)
        .order('updated_at', { ascending: false })
        .limit(50);

      // Fetch customers
      const { data: customers } = await supabase
        .from('customers')
        .select('id, email, first_name, last_name, created_at')
        .eq('store_id', store.id)
        .gte('created_at', startDate)
        .order('created_at', { ascending: false })
        .limit(50);

      // Fetch inventory movements
      const { data: inventory } = await supabase
        .from('inventory_movements')
        .select('id, item_name, movement_type, quantity_change, created_at, reason')
        .eq('store_id', store.id)
        .gte('created_at', startDate)
        .order('created_at', { ascending: false })
        .limit(50);

      // Fetch discount codes
      const { data: discounts } = await supabase
        .from('discount_codes')
        .select('id, code, discount_type, discount_value, created_at, updated_at')
        .eq('store_id', store.id)
        .gte('updated_at', startDate)
        .order('updated_at', { ascending: false })
        .limit(30);

      const allActivities: ActivityItem[] = [];

      // Process orders
      orders?.forEach((order) => {
        allActivities.push({
          id: `order-${order.id}`,
          type: 'order',
          action: order.status === 'pending' ? 'New order placed' : `Order ${order.status}`,
          description: `Order #${order.order_number}`,
          details: `Total: $${order.total.toFixed(2)}`,
          timestamp: order.created_at,
          status: order.status === 'delivered' ? 'success' : order.status === 'canceled' ? 'error' : 'info',
          metadata: { orderId: order.id, orderNumber: order.order_number },
        });
      });

      // Process products
      products?.forEach((product) => {
        const isNew = new Date(product.created_at).getTime() === new Date(product.updated_at).getTime();
        allActivities.push({
          id: `product-${product.id}-${isNew ? 'create' : 'update'}`,
          type: 'product',
          action: isNew ? 'Product created' : 'Product updated',
          description: product.name,
          details: product.is_active ? 'Active' : 'Draft',
          timestamp: isNew ? product.created_at : product.updated_at,
          status: 'success',
          metadata: { productId: product.id },
        });
      });

      // Process customers
      customers?.forEach((customer) => {
        allActivities.push({
          id: `customer-${customer.id}`,
          type: 'customer',
          action: 'Customer signed up',
          description: customer.email,
          details: customer.first_name ? `${customer.first_name} ${customer.last_name || ''}`.trim() : undefined,
          timestamp: customer.created_at,
          status: 'success',
          metadata: { customerId: customer.id },
        });
      });

      // Process inventory movements
      inventory?.forEach((movement) => {
        allActivities.push({
          id: `inventory-${movement.id}`,
          type: 'inventory',
          action: movement.movement_type === 'in' ? 'Stock added' : movement.movement_type === 'out' ? 'Stock removed' : 'Stock adjusted',
          description: movement.item_name,
          details: `${movement.quantity_change > 0 ? '+' : ''}${movement.quantity_change} units${movement.reason ? ` - ${movement.reason}` : ''}`,
          timestamp: movement.created_at,
          status: movement.movement_type === 'in' ? 'success' : movement.movement_type === 'out' ? 'warning' : 'info',
        });
      });

      // Process discounts
      discounts?.forEach((discount) => {
        const isNew = new Date(discount.created_at).getTime() === new Date(discount.updated_at).getTime();
        allActivities.push({
          id: `discount-${discount.id}`,
          type: 'discount',
          action: isNew ? 'Discount created' : 'Discount updated',
          description: discount.code,
          details: discount.discount_type === 'percentage' ? `${discount.discount_value}% off` : `$${discount.discount_value} off`,
          timestamp: isNew ? discount.created_at : discount.updated_at,
          status: 'success',
        });
      });

      // Sort by timestamp
      allActivities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

      setActivities(allActivities);
    } catch (error) {
      console.error('Error fetching activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredActivities = activities.filter((activity) => {
    const matchesSearch = searchQuery
      ? activity.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        activity.action.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    const matchesType = typeFilter === 'all' || activity.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const groupActivitiesByDate = (items: ActivityItem[]) => {
    const groups: Record<string, ActivityItem[]> = {};
    items.forEach((item) => {
      const date = new Date(item.timestamp);
      let key: string;
      if (isToday(date)) {
        key = 'Today';
      } else if (isYesterday(date)) {
        key = 'Yesterday';
      } else {
        key = format(date, 'EEEE, MMMM d');
      }
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });
    return groups;
  };

  const groupedActivities = groupActivitiesByDate(filteredActivities);

  const stats = {
    total: activities.length,
    orders: activities.filter((a) => a.type === 'order').length,
    products: activities.filter((a) => a.type === 'product').length,
    customers: activities.filter((a) => a.type === 'customer').length,
  };

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle2 className="h-3 w-3 text-emerald-600" />;
      case 'warning':
        return <AlertCircle className="h-3 w-3 text-amber-600" />;
      case 'error':
        return <XCircle className="h-3 w-3 text-red-600" />;
      default:
        return <Clock className="h-3 w-3 text-muted-foreground" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-muted/30 border-0">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                <Activity className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-xs text-muted-foreground">Total Events</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-muted/30 border-0">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                <ShoppingCart className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.orders}</p>
                <p className="text-xs text-muted-foreground">Order Events</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-muted/30 border-0">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                <Package className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.products}</p>
                <p className="text-xs text-muted-foreground">Product Events</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-muted/30 border-0">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                <Users className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.customers}</p>
                <p className="text-xs text-muted-foreground">Customer Events</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-muted-foreground" />
                Activity Log
              </CardTitle>
              <CardDescription>Track all store actions and events</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={fetchActivities} disabled={loading}>
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search activities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full md:w-40">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="order">Orders</SelectItem>
                <SelectItem value="product">Products</SelectItem>
                <SelectItem value="customer">Customers</SelectItem>
                <SelectItem value="inventory">Inventory</SelectItem>
                <SelectItem value="discount">Discounts</SelectItem>
                <SelectItem value="settings">Settings</SelectItem>
              </SelectContent>
            </Select>
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-full md:w-40">
                <Calendar className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Date range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="24hours">Last 24 hours</SelectItem>
                <SelectItem value="7days">Last 7 days</SelectItem>
                <SelectItem value="30days">Last 30 days</SelectItem>
                <SelectItem value="90days">Last 90 days</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Activity Timeline */}
          <ScrollArea className="h-[600px] pr-4">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : filteredActivities.length === 0 ? (
              <div className="text-center py-12">
                <Activity className="h-12 w-12 mx-auto text-muted-foreground/40 mb-4" />
                <p className="text-muted-foreground">No activities found</p>
                <p className="text-sm text-muted-foreground/60">Try adjusting your filters</p>
              </div>
            ) : (
              <div className="space-y-6">
                {Object.entries(groupedActivities).map(([date, items]) => (
                  <div key={date}>
                    <div className="sticky top-0 bg-background/95 backdrop-blur-sm py-2 mb-3 z-10">
                      <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        {date}
                        <Badge variant="secondary" className="ml-2">{items.length}</Badge>
                      </h3>
                    </div>
                    <div className="space-y-2">
                      {items.map((activity) => {
                        const config = typeConfig[activity.type];
                        const Icon = config.icon;
                        return (
                          <div
                            key={activity.id}
                            className="flex items-start gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors group"
                          >
                            <div className={`h-9 w-9 rounded-lg ${config.bg} flex items-center justify-center shrink-0`}>
                              <Icon className={`h-4 w-4 ${config.color}`} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="text-sm font-medium">{activity.action}</p>
                                {activity.status && getStatusIcon(activity.status)}
                              </div>
                              <p className="text-sm text-muted-foreground truncate">{activity.description}</p>
                              {activity.details && (
                                <p className="text-xs text-muted-foreground/70 mt-0.5">{activity.details}</p>
                              )}
                            </div>
                            <div className="text-right shrink-0">
                              <p className="text-xs text-muted-foreground">
                                {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                              </p>
                              <p className="text-xs text-muted-foreground/60">
                                {format(new Date(activity.timestamp), 'h:mm a')}
                              </p>
                            </div>
                            <ChevronRight className="h-4 w-4 text-muted-foreground/40 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
