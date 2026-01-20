// Order History Component
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { ThemeId } from '@/themes/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Package, ChevronRight, ShoppingBag, Eye } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { getAccountConfig, ThemedAccountCard } from './ThemedAccountLayout';

interface Order {
  id: string;
  order_number: string;
  status: string;
  total: number;
  created_at: string;
  items_count?: number;
}

interface OrderHistoryProps {
  themeId: ThemeId;
  storeSlug: string;
  storeId: string;
  customerId?: string;
}

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  processing: 'bg-blue-100 text-blue-700 border-blue-200',
  shipped: 'bg-purple-100 text-purple-700 border-purple-200',
  delivered: 'bg-green-100 text-green-700 border-green-200',
  cancelled: 'bg-red-100 text-red-700 border-red-200',
  refunded: 'bg-gray-100 text-gray-700 border-gray-200',
};

export function OrderHistory({ themeId, storeSlug, storeId, customerId }: OrderHistoryProps) {
  const config = getAccountConfig(themeId);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (customerId) {
      loadOrders();
    } else {
      setLoading(false);
    }
  }, [customerId]);

  async function loadOrders() {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        id, order_number, status, total, created_at,
        order_items(id)
      `)
      .eq('store_id', storeId)
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false })
      .limit(20);

    if (!error && data) {
      setOrders(data.map(order => ({
        ...order,
        items_count: order.order_items?.length || 0,
      })));
    }
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <ThemedAccountCard themeId={themeId} className="text-center py-12">
        <ShoppingBag className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-medium mb-2">No orders yet</h3>
        <p className="text-muted-foreground mb-4">
          When you place an order, it will appear here
        </p>
        <Button asChild className={cn(config.buttonClass)}>
          <Link to={`/store/${storeSlug}/products`}>Start Shopping</Link>
        </Button>
      </ThemedAccountCard>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <ThemedAccountCard key={order.id} themeId={themeId}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={cn(
                'w-12 h-12 rounded-full flex items-center justify-center',
                'bg-primary/10'
              )}>
                <Package className={cn('h-6 w-6', config.accentClass)} />
              </div>
              <div>
                <p className="font-medium">Order #{order.order_number}</p>
                <p className="text-sm text-muted-foreground">
                  {format(new Date(order.created_at), 'MMM d, yyyy')} • {order.items_count} item{order.items_count !== 1 ? 's' : ''}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="font-medium">${order.total.toFixed(2)}</p>
                <Badge 
                  variant="outline" 
                  className={cn('capitalize text-xs', statusColors[order.status] || '')}
                >
                  {order.status}
                </Badge>
              </div>
              <Button variant="ghost" size="icon" asChild>
                <Link to={`/store/${storeSlug}/order-confirmation/${order.id}`}>
                  <Eye className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </ThemedAccountCard>
      ))}
    </div>
  );
}
