import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useStore } from '@/hooks/useStore';
import { isLaravelAuthEnabled } from '@/lib/laravelApi';
import {
  formatLaravelError,
  laravelListOrders,
  laravelPatchOrder,
  type LaravelOrderRow,
} from '@/lib/merchantApi';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { Search, ShoppingCart, Eye, Plus, MoreHorizontal, Download, RefreshCw, CheckCircle, MessageCircle } from 'lucide-react';
import { format } from 'date-fns';
import { CreateOrderDialog } from './CreateOrderDialog';

interface OrderItem {
  name: string;
  quantity: number;
  unit_price: number;
  sku: string | null;
}

interface Order {
  id: string;
  order_number: string;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'canceled' | 'refunded';
  total: number;
  created_at: string;
  paid_at: string | null;
  customer: { first_name: string | null; last_name: string | null; email: string; phone: string | null } | null;
  order_items: OrderItem[];
}

function orderAmount(value: number | string | undefined): number {
  if (value === undefined) {
    return 0;
  }
  return typeof value === 'string' ? parseFloat(value) || 0 : value;
}

function customerFromLaravelOrder(o: LaravelOrderRow): Order['customer'] {
  if (o.customer) {
    return {
      first_name: o.customer.first_name,
      last_name: o.customer.last_name,
      email: o.customer.email,
      phone: o.customer.phone,
    };
  }
  const addr = o.shipping_address;
  if (addr && typeof addr === 'object') {
    const email = typeof addr.email === 'string' ? addr.email : '';
    const first = typeof addr.first_name === 'string' ? addr.first_name : null;
    const last = typeof addr.last_name === 'string' ? addr.last_name : null;
    const phone = typeof addr.phone === 'string' ? addr.phone : null;
    if (email || first || last) {
      return { first_name: first, last_name: last, email: email || '—', phone };
    }
  }
  return null;
}

function mapLaravelOrderToRow(o: LaravelOrderRow): Order {
  return {
    id: o.id,
    order_number: o.order_number,
    status: o.status as Order['status'],
    total: orderAmount(o.total),
    created_at: o.created_at ?? '',
    paid_at: o.paid_at,
    customer: customerFromLaravelOrder(o),
    order_items: (o.items ?? []).map((item) => ({
      name: item.name,
      quantity: item.quantity,
      unit_price: orderAmount(item.unit_price),
      sku: item.sku,
    })),
  };
}

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
  confirmed: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  processing: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
  shipped: 'bg-cyan-500/10 text-cyan-600 border-cyan-500/20',
  delivered: 'bg-green-500/10 text-green-600 border-green-500/20',
  canceled: 'bg-red-500/10 text-red-600 border-red-500/20',
  refunded: 'bg-gray-500/10 text-gray-600 border-gray-500/20',
};

export function OrderList() {
  const { store } = useStore();
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedOrders, setSelectedOrders] = useState<Set<string>>(new Set());
  const [bulkUpdating, setBulkUpdating] = useState(false);

  useEffect(() => {
    if (store) {
      fetchOrders();
    }
  }, [store]);

  async function fetchOrders() {
    if (!store) return;

    if (isLaravelAuthEnabled()) {
      try {
        const rows = await laravelListOrders(store.id);
        setOrders(rows.map(mapLaravelOrderToRow));
      } catch (e) {
        toast({
          variant: 'destructive',
          title: 'Error loading orders',
          description: formatLaravelError(e),
        });
      }
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('orders')
      .select(`
        id, order_number, status, total, created_at, paid_at,
        customer:customers(first_name, last_name, email, phone),
        order_items(name, quantity, unit_price, sku)
      `)
      .eq('store_id', store.id)
      .order('created_at', { ascending: false });

    if (error) {
      toast({ variant: 'destructive', title: 'Error loading orders', description: error.message });
    } else {
      setOrders(data || []);
    }
    setLoading(false);
  }

  async function updateStatus(orderId: string, newStatus: string) {
    if (!store) return;

    if (isLaravelAuthEnabled()) {
      try {
        await laravelPatchOrder(store.id, orderId, { status: newStatus });
        setOrders(
          orders.map((o) => (o.id === orderId ? { ...o, status: newStatus as Order['status'] } : o)),
        );
        toast({ title: 'Order updated' });
      } catch (e) {
        toast({
          variant: 'destructive',
          title: 'Error updating order',
          description: formatLaravelError(e),
        });
      }
      return;
    }

    const updateData: Record<string, unknown> = { status: newStatus };

    if (newStatus === 'shipped') updateData.shipped_at = new Date().toISOString();
    if (newStatus === 'delivered') updateData.delivered_at = new Date().toISOString();
    if (newStatus === 'canceled') updateData.canceled_at = new Date().toISOString();

    const { error } = await supabase
      .from('orders')
      .update(updateData)
      .eq('id', orderId);

    if (error) {
      toast({ variant: 'destructive', title: 'Error updating order', description: error.message });
    } else {
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus as Order['status'] } : o));
      toast({ title: 'Order updated' });

      try {
        await supabase.functions.invoke('send-order-email', {
          body: { orderId, type: 'status_update', newStatus }
        });
      } catch (emailError) {
        console.error('Failed to send status email:', emailError);
      }
    }
  }

  // Bulk actions
  const toggleSelectAll = () => {
    if (selectedOrders.size === filteredOrders.length) {
      setSelectedOrders(new Set());
    } else {
      setSelectedOrders(new Set(filteredOrders.map(o => o.id)));
    }
  };

  const toggleSelectOrder = (orderId: string) => {
    const newSelected = new Set(selectedOrders);
    if (newSelected.has(orderId)) {
      newSelected.delete(orderId);
    } else {
      newSelected.add(orderId);
    }
    setSelectedOrders(newSelected);
  };

  async function bulkUpdateStatus(newStatus: string) {
    if (selectedOrders.size === 0 || !store) return;

    setBulkUpdating(true);

    if (isLaravelAuthEnabled()) {
      try {
        for (const id of selectedOrders) {
          await laravelPatchOrder(store.id, id, { status: newStatus });
        }
        setOrders(
          orders.map((o) =>
            selectedOrders.has(o.id) ? { ...o, status: newStatus as Order['status'] } : o,
          ),
        );
        toast({ title: `${selectedOrders.size} orders updated to ${newStatus}` });
        setSelectedOrders(new Set());
      } catch (e) {
        toast({
          variant: 'destructive',
          title: 'Error updating orders',
          description: formatLaravelError(e),
        });
      }
      setBulkUpdating(false);
      return;
    }

    const updateData: Record<string, unknown> = { status: newStatus };

    if (newStatus === 'shipped') updateData.shipped_at = new Date().toISOString();
    if (newStatus === 'delivered') updateData.delivered_at = new Date().toISOString();
    if (newStatus === 'canceled') updateData.canceled_at = new Date().toISOString();

    const { error } = await supabase
      .from('orders')
      .update(updateData)
      .in('id', Array.from(selectedOrders));

    if (error) {
      toast({ variant: 'destructive', title: 'Error updating orders', description: error.message });
    } else {
      setOrders(orders.map(o => 
        selectedOrders.has(o.id) ? { ...o, status: newStatus as Order['status'] } : o
      ));
      toast({ title: `${selectedOrders.size} orders updated to ${newStatus}` });
      setSelectedOrders(new Set());
    }
    setBulkUpdating(false);
  }

  function exportToCSV() {
    const ordersToExport = selectedOrders.size > 0 
      ? filteredOrders.filter(o => selectedOrders.has(o.id))
      : filteredOrders;

    const headers = ['Order Number', 'Customer Name', 'Customer Email', 'Status', 'Paid', 'Total', 'Products', 'Date'];
    const rows = ordersToExport.map(order => {
      // Format products as "ProductName (xQty @ $Price)"
      const products = order.order_items?.map(item => 
        `${item.name} (x${item.quantity} @ $${item.unit_price.toFixed(2)})`
      ).join('; ') || '';
      
      return [
        order.order_number,
        order.customer ? `${order.customer.first_name || ''} ${order.customer.last_name || ''}`.trim() : 'Guest',
        order.customer?.email || '',
        order.status,
        order.paid_at ? 'Yes' : 'No',
        order.total.toFixed(2),
        products,
        format(new Date(order.created_at), 'yyyy-MM-dd HH:mm')
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `orders-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    link.click();
    
    toast({ title: `Exported ${ordersToExport.length} orders to CSV` });
  }

  function openBulkWhatsAppNotifications(status: string) {
    const settings = store?.settings as { 
      contactInfo?: { whatsapp?: string };
      whatsappTemplates?: Record<string, string>;
    } | null;
    const storeWhatsApp = settings?.contactInfo?.whatsapp;
    
    if (!storeWhatsApp) {
      toast({ variant: 'destructive', title: 'WhatsApp not configured', description: 'Please add your WhatsApp number in WhatsApp Settings.' });
      return;
    }

    const selectedOrdersList = filteredOrders.filter(o => selectedOrders.has(o.id) && o.customer?.phone);
    
    if (selectedOrdersList.length === 0) {
      toast({ variant: 'destructive', title: 'No valid orders', description: 'Selected orders must have customer phone numbers.' });
      return;
    }

    // Get custom templates or use defaults
    const customTemplates = settings?.whatsappTemplates;
    const defaultMessages: Record<string, string> = {
      confirmed: `Hi {customer_name}! Great news - your order #{order_number} has been confirmed. We're preparing it for shipment. Thank you for shopping with {store_name}!`,
      processing: `Hi {customer_name}! Your order #{order_number} is now being processed. We'll notify you once it ships!`,
      shipped: `Hi {customer_name}! Your order #{order_number} has been shipped! Thank you for shopping with {store_name}!`,
      delivered: `Hi {customer_name}! Your order #{order_number} has been delivered. We hope you love your purchase!`,
    };

    const template = customTemplates?.[status] || defaultMessages[status];
    if (!template) {
      toast({ variant: 'destructive', title: 'Invalid status for notification' });
      return;
    }

    // Open WhatsApp for each selected order (limited to first 5 to avoid popup blocking)
    const ordersToNotify = selectedOrdersList.slice(0, 5);
    
    ordersToNotify.forEach((order, index) => {
      const customerPhone = order.customer!.phone!.replace(/[\s-]/g, '').replace(/^\+/, '');
      const customerName = [order.customer!.first_name, order.customer!.last_name].filter(Boolean).join(' ') || 'Customer';
      
      const message = template
        .replace(/{customer_name}/g, customerName)
        .replace(/{order_number}/g, order.order_number)
        .replace(/{store_name}/g, store?.name || 'our store')
        .replace(/{order_total}/g, `$${order.total.toFixed(2)}`);
      
      setTimeout(() => {
        window.open(`https://wa.me/${customerPhone}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
      }, index * 500); // Stagger to avoid popup blocking
    });

    if (selectedOrdersList.length > 5) {
      toast({ 
        title: `Opened ${ordersToNotify.length} WhatsApp chats`, 
        description: `${selectedOrdersList.length - 5} more orders have phone numbers. Please notify them separately.` 
      });
    } else {
      toast({ title: `Opened ${ordersToNotify.length} WhatsApp chats` });
    }
  }

  const filteredOrders = orders.filter(order => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      order.order_number.toLowerCase().includes(q) ||
      (order.customer?.email?.toLowerCase().includes(q) ?? false);
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <ShoppingCart className="h-8 w-8 animate-pulse text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Orders</h2>
          <p className="text-muted-foreground">Manage customer orders</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={exportToCSV}>
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
          <Button onClick={() => setShowCreateDialog(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create Order
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search orders..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="processing">Processing</SelectItem>
            <SelectItem value="shipped">Shipped</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
            <SelectItem value="canceled">Canceled</SelectItem>
          </SelectContent>
        </Select>
        
        {selectedOrders.size > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" disabled={bulkUpdating}>
                {bulkUpdating ? <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />}
                Bulk Actions ({selectedOrders.size})
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Update Status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => bulkUpdateStatus('confirmed')}>Mark as Confirmed</DropdownMenuItem>
              <DropdownMenuItem onClick={() => bulkUpdateStatus('processing')}>Mark as Processing</DropdownMenuItem>
              <DropdownMenuItem onClick={() => bulkUpdateStatus('shipped')}>Mark as Shipped</DropdownMenuItem>
              <DropdownMenuItem onClick={() => bulkUpdateStatus('delivered')}>Mark as Delivered</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => bulkUpdateStatus('canceled')} className="text-destructive">Mark as Canceled</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuLabel className="flex items-center gap-2">
                <MessageCircle className="h-3 w-3" />
                WhatsApp Notify
              </DropdownMenuLabel>
              <DropdownMenuItem onClick={() => openBulkWhatsAppNotifications('confirmed')}>
                <MessageCircle className="h-3 w-3 mr-2 text-green-600" />
                Notify: Confirmed
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => openBulkWhatsAppNotifications('shipped')}>
                <MessageCircle className="h-3 w-3 mr-2 text-green-600" />
                Notify: Shipped
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => openBulkWhatsAppNotifications('delivered')}>
                <MessageCircle className="h-3 w-3 mr-2 text-green-600" />
                Notify: Delivered
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-border rounded-lg">
          <ShoppingCart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-2">No orders yet</h3>
          <p className="text-muted-foreground">Orders will appear here when customers make purchases</p>
        </div>
      ) : (
        <div className="border border-border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox 
                    checked={selectedOrders.size === filteredOrders.length && filteredOrders.length > 0}
                    onCheckedChange={toggleSelectAll}
                  />
                </TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Paid</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.map((order) => (
                <TableRow key={order.id} className={selectedOrders.has(order.id) ? 'bg-muted/50' : ''}>
                  <TableCell>
                    <Checkbox 
                      checked={selectedOrders.has(order.id)}
                      onCheckedChange={() => toggleSelectOrder(order.id)}
                    />
                  </TableCell>
                  <TableCell className="font-medium">#{order.order_number}</TableCell>
                  <TableCell>
                    {order.customer ? (
                      <div>
                        <p className="font-medium">
                          {order.customer.first_name} {order.customer.last_name}
                        </p>
                        <p className="text-sm text-muted-foreground">{order.customer.email}</p>
                      </div>
                    ) : (
                      <span className="text-muted-foreground">Guest</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Select value={order.status} onValueChange={(val) => updateStatus(order.id, val)}>
                      <SelectTrigger className={`w-[130px] h-8 ${statusColors[order.status]}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="confirmed">Confirmed</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="shipped">Shipped</SelectItem>
                        <SelectItem value="delivered">Delivered</SelectItem>
                        <SelectItem value="canceled">Canceled</SelectItem>
                        <SelectItem value="refunded">Refunded</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Badge variant={order.paid_at ? 'default' : 'secondary'} className={order.paid_at ? 'bg-green-500/10 text-green-600 border-green-500/20' : ''}>
                      {order.paid_at ? 'Paid' : 'Unpaid'}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">${order.total.toFixed(2)}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {format(new Date(order.created_at), 'MMM d, yyyy')}
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" asChild>
                      <Link to={`/dashboard/orders/${order.id}`}>
                        <Eye className="h-4 w-4" />
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <CreateOrderDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onSuccess={fetchOrders}
      />
    </div>
  );
}
