import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useStore } from '@/hooks/useStore';
import { isLaravelAuthEnabled } from '@/lib/laravelApi';
import {
  formatLaravelError,
  laravelGetOrder,
  laravelPatchOrder,
  type LaravelOrderRow,
} from '@/lib/merchantApi';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Package, User, MapPin, CreditCard, Loader2, History, DollarSign, MessageCircle, Mail } from 'lucide-react';
import { format } from 'date-fns';
import { OrderTimeline } from './OrderTimeline';
import { OrderInvoice } from './OrderInvoice';
import { OrderRefund } from './OrderRefund';
import { ShippingLabel } from './ShippingLabel';

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  unit_price: number;
  total: number;
  sku: string | null;
}

interface Order {
  id: string;
  order_number: string;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'canceled' | 'refunded';
  subtotal: number;
  discount_amount: number;
  shipping_amount: number;
  tax_amount: number;
  total: number;
  currency: string;
  notes: string | null;
  shipping_address: unknown;
  billing_address: unknown;
  created_at: string;
  paid_at: string | null;
  shipped_at: string | null;
  delivered_at: string | null;
  canceled_at: string | null;
  refund_status: string | null;
  refund_amount: number | null;
  refund_reason: string | null;
  refunded_at: string | null;
  payment_method: string | null;
  customer: { 
    id: string;
    first_name: string | null; 
    last_name: string | null; 
    email: string;
    phone: string | null;
  } | null;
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

function num(v: number | string | null | undefined): number {
  if (v === null || v === undefined) {
    return 0;
  }
  return typeof v === 'string' ? parseFloat(v) || 0 : v;
}

function mapLaravelOrderDetail(row: LaravelOrderRow): Order {
  const cust = row.customer
    ? {
        id: row.customer.id,
        first_name: row.customer.first_name,
        last_name: row.customer.last_name,
        email: row.customer.email,
        phone: row.customer.phone,
      }
    : null;

  return {
    id: row.id,
    order_number: row.order_number,
    status: row.status as Order['status'],
    subtotal: num(row.subtotal ?? row.total),
    discount_amount: num(row.discount_amount),
    shipping_amount: num(row.shipping_amount),
    tax_amount: num(row.tax_amount),
    total: num(row.total),
    currency: row.currency ?? 'USD',
    notes: row.notes ?? null,
    shipping_address: row.shipping_address ?? null,
    billing_address: row.billing_address ?? null,
    created_at: row.created_at ?? '',
    paid_at: row.paid_at,
    shipped_at: row.shipped_at ?? null,
    delivered_at: row.delivered_at ?? null,
    canceled_at: row.canceled_at ?? null,
    refund_status: row.refund_status ?? null,
    refund_amount: row.refund_amount != null ? num(row.refund_amount) : null,
    refund_reason: row.refund_reason ?? null,
    refunded_at: row.refunded_at ?? null,
    payment_method: row.payment_method ?? null,
    customer: cust,
  };
}

function mapLaravelLineItems(items: LaravelOrderRow['items']): OrderItem[] {
  return (items ?? []).map((item, idx) => ({
    id: item.id ?? `line-${idx}`,
    name: item.name,
    quantity: item.quantity,
    unit_price: num(item.unit_price),
    total: item.total != null ? num(item.total) : num(item.unit_price) * item.quantity,
    sku: item.sku,
  }));
}

type TimelineEntry = { id: string; status: string; notes: string | null; created_at: string };

export function OrderDetail() {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Extract order ID from path: /dashboard/orders/:orderId
  const pathParts = location.pathname.split('/');
  const orderId = pathParts[3]; // Get the orderId from path
  
  const { store } = useStore();
  const { toast } = useToast();
  const [order, setOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [laravelTimeline, setLaravelTimeline] = useState<TimelineEntry[] | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [storeWhatsApp, setStoreWhatsApp] = useState('');
  const [sendingEmail, setSendingEmail] = useState(false);

  useEffect(() => {
    if (store && orderId) {
      fetchOrder();
      // Get store WhatsApp number
      const settings = store.settings as { contactInfo?: { whatsapp?: string } } | null;
      setStoreWhatsApp(settings?.contactInfo?.whatsapp || '');
    }
  }, [store, orderId]);

  async function fetchOrder() {
    if (!store || !orderId) return;

    if (isLaravelAuthEnabled()) {
      try {
        const row = await laravelGetOrder(store.id, orderId);
        setOrder(mapLaravelOrderDetail(row));
        setOrderItems(mapLaravelLineItems(row.items));
        setLaravelTimeline(
          (row.status_history ?? []).map((h) => ({
            id: h.id,
            status: h.status,
            notes: h.notes,
            created_at: h.created_at ?? '',
          })),
        );
      } catch (e) {
        toast({
          variant: 'destructive',
          title: 'Error loading order',
          description: formatLaravelError(e),
        });
        setLoading(false);
        navigate('/dashboard/orders');
        return;
      }
      setLoading(false);
      return;
    }

    setLaravelTimeline(undefined);

    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .select(`
        *,
        customer:customers(id, first_name, last_name, email, phone)
      `)
      .eq('id', orderId)
      .eq('store_id', store.id)
      .maybeSingle();

    if (orderError) {
      toast({ variant: 'destructive', title: 'Error loading order', description: orderError.message });
      setLoading(false);
      return;
    }

    if (!orderData) {
      toast({ variant: 'destructive', title: 'Order not found' });
      navigate('/dashboard/orders');
      return;
    }

    setOrder(orderData);

    const { data: itemsData, error: itemsError } = await supabase
      .from('order_items')
      .select('*')
      .eq('order_id', orderId);

    if (itemsError) {
      toast({ variant: 'destructive', title: 'Error loading order items', description: itemsError.message });
    } else {
      setOrderItems(itemsData || []);
    }

    setLoading(false);
  }

  async function updateStatus(newStatus: string) {
    if (!order || !store) return;

    if (isLaravelAuthEnabled()) {
      try {
        await laravelPatchOrder(store.id, order.id, { status: newStatus });
        await fetchOrder();
        toast({ title: 'Order status updated' });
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
      .eq('id', order.id);

    if (error) {
      toast({ variant: 'destructive', title: 'Error updating order', description: error.message });
    } else {
      setOrder({ ...order, status: newStatus as Order['status'] });
      toast({ title: 'Order status updated' });

      try {
        await supabase.functions.invoke('send-order-email', {
          body: { orderId: order.id, type: 'status_update', newStatus }
        });
      } catch (emailError) {
        console.error('Failed to send status email:', emailError);
      }
    }
  }

  async function markAsPaid() {
    if (!order || !store) return;

    if (isLaravelAuthEnabled()) {
      try {
        await laravelPatchOrder(store.id, order.id, {
          status: order.status,
          paid_at: new Date().toISOString(),
        });
        await fetchOrder();
        toast({ title: 'Order marked as paid' });
      } catch (e) {
        toast({
          variant: 'destructive',
          title: 'Error marking order as paid',
          description: formatLaravelError(e),
        });
      }
      return;
    }

    const { error } = await supabase
      .from('orders')
      .update({ paid_at: new Date().toISOString() })
      .eq('id', order.id);

    if (error) {
      toast({ variant: 'destructive', title: 'Error marking order as paid', description: error.message });
    } else {
      setOrder({ ...order, paid_at: new Date().toISOString() });
      toast({ title: 'Order marked as paid' });
    }
  }

  // Show mark as paid for any unpaid order (for manual verification of COD/Wish/Bank payments)
  const canMarkAsPaid = order && !order.paid_at;

  const getWhatsAppNotificationUrl = (status: string) => {
    if (!storeWhatsApp || !order?.customer?.phone) return null;
    
    const customerPhone = order.customer.phone.replace(/[\s-]/g, '').replace(/^\+/, '');
    const customerName = [order.customer.first_name, order.customer.last_name].filter(Boolean).join(' ') || 'Customer';
    
    // Get custom templates from store settings or use defaults
    const storeSettings = store?.settings as { whatsappTemplates?: Record<string, string> } | null;
    const customTemplates = storeSettings?.whatsappTemplates;
    
    const defaultMessages: Record<string, string> = {
      confirmed: `Hi {customer_name}! Great news - your order #{order_number} has been confirmed. We're preparing it for shipment. Thank you for shopping with {store_name}!`,
      processing: `Hi {customer_name}! Your order #{order_number} is now being processed. We'll notify you once it ships. Thank you for your patience!`,
      shipped: `Hi {customer_name}! Your order #{order_number} has been shipped! You can track your order using the tracking information provided. Thank you for shopping with {store_name}!`,
      delivered: `Hi {customer_name}! Your order #{order_number} has been delivered. We hope you love your purchase! If you have any questions, feel free to reach out.`,
      canceled: `Hi {customer_name}, we're sorry to inform you that your order #{order_number} has been canceled. If you have any questions, please contact us.`,
    };
    
    const template = customTemplates?.[status] || defaultMessages[status];
    if (!template) return null;
    
    // Replace template variables
    const message = template
      .replace(/{customer_name}/g, customerName)
      .replace(/{order_number}/g, order.order_number)
      .replace(/{store_name}/g, store?.name || 'our store')
      .replace(/{order_total}/g, `$${order.total.toFixed(2)}`);
    
    return `https://wa.me/${customerPhone}?text=${encodeURIComponent(message)}`;
  };

  const sendEmailNotification = async (status: string) => {
    if (!order?.customer?.email) {
      toast({ variant: 'destructive', title: 'No email address', description: 'Customer has no email address' });
      return;
    }

    if (isLaravelAuthEnabled()) {
      toast({
        title: 'Email notifications',
        description: 'Status updates trigger platform emails automatically when you change order status.',
      });
      return;
    }

    setSendingEmail(true);
    try {
      const { data, error } = await supabase.functions.invoke('send-order-email', {
        body: { 
          orderId: order.id, 
          type: 'status_update', 
          newStatus: status 
        }
      });
      
      if (error) throw error;
      
      if (data?.emailSent) {
        toast({ title: 'Email sent', description: 'Customer has been notified via email' });
      } else if (data?.warning) {
        toast({ variant: 'destructive', title: 'Email not sent', description: data.warning });
      }
    } catch (err) {
      console.error('Failed to send email:', err);
      toast({ variant: 'destructive', title: 'Failed to send email' });
    } finally {
      setSendingEmail(false);
    }
  };

  const formatAddress = (address: unknown) => {
    if (!address || typeof address !== 'object') return null;
    const addr = address as Record<string, unknown>;
    const parts = [
      addr.address_line1,
      addr.address_line2,
      [addr.city, addr.state, addr.postal_code].filter(Boolean).join(', '),
      addr.country
    ].filter(Boolean);
    return parts.join('\n');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Order not found</p>
        <Button asChild className="mt-4">
          <Link to="/dashboard/orders">Back to Orders</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard/orders')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h2 className="text-2xl font-bold text-foreground">Order #{order.order_number}</h2>
            <p className="text-muted-foreground">
              {format(new Date(order.created_at), 'MMMM d, yyyy h:mm a')}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Select value={order.status} onValueChange={updateStatus}>
            <SelectTrigger className={`w-[150px] ${statusColors[order.status]}`}>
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
          {storeWhatsApp && order.customer?.phone && getWhatsAppNotificationUrl(order.status) && (
            <Button
              variant="outline"
              size="sm"
              className="gap-2 border-green-500 text-green-600 hover:bg-green-50 hover:text-green-700"
              onClick={() => window.open(getWhatsAppNotificationUrl(order.status)!, '_blank', 'noopener,noreferrer')}
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </Button>
          )}
          {order.customer?.email && (
            <Button
              variant="outline"
              size="sm"
              className="gap-2 border-blue-500 text-blue-600 hover:bg-blue-50 hover:text-blue-700"
              onClick={() => sendEmailNotification(order.status)}
              disabled={sendingEmail}
            >
              <Mail className="h-4 w-4" />
              {sendingEmail ? 'Sending...' : 'Email'}
            </Button>
          )}
          <OrderInvoice order={order} orderItems={orderItems} storeName={store?.name || 'Store'} />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <User className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-sm font-medium">Customer</CardTitle>
          </CardHeader>
          <CardContent>
            {order.customer ? (
              <div className="space-y-1">
                <p className="font-medium">
                  {order.customer.first_name} {order.customer.last_name}
                </p>
                <p className="text-sm text-muted-foreground">{order.customer.email}</p>
                {order.customer.phone && (
                  <p className="text-sm text-muted-foreground">{order.customer.phone}</p>
                )}
              </div>
            ) : (
              <p className="text-muted-foreground">Guest checkout</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-sm font-medium">Shipping Address</CardTitle>
          </CardHeader>
          <CardContent>
            {order.shipping_address ? (
              <p className="text-sm whitespace-pre-line">
                {formatAddress(order.shipping_address)}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">No shipping address</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <CreditCard className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-sm font-medium">Payment</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {order.payment_method && (
                <p className="text-sm">
                  <span className="text-muted-foreground">Method:</span>{' '}
                  <span className="capitalize">{order.payment_method.replace(/_/g, ' ')}</span>
                </p>
              )}
              <p className="text-sm">
                Status: {order.paid_at ? (
                  <Badge variant="secondary" className="bg-green-500/10 text-green-600">Paid</Badge>
                ) : (
                  <Badge variant="secondary" className="bg-yellow-500/10 text-yellow-600">Unpaid</Badge>
                )}
              </p>
              {order.paid_at && (
                <p className="text-sm text-muted-foreground">
                  {format(new Date(order.paid_at), 'MMM d, yyyy h:mm a')}
                </p>
              )}
              {canMarkAsPaid && (
                <Button size="sm" variant="outline" onClick={markAsPaid} className="mt-2">
                  <DollarSign className="h-3 w-3 mr-1" />
                  Mark as Paid
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center gap-2">
          <Package className="h-4 w-4 text-muted-foreground" />
          <CardTitle className="text-sm font-medium">Order Items</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead className="text-right">Price</TableHead>
                <TableHead className="text-right">Qty</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orderItems.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.name}</TableCell>
                  <TableCell className="text-muted-foreground">{item.sku || '-'}</TableCell>
                  <TableCell className="text-right">${item.unit_price.toFixed(2)}</TableCell>
                  <TableCell className="text-right">{item.quantity}</TableCell>
                  <TableCell className="text-right font-medium">${item.total.toFixed(2)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="mt-4 flex justify-end">
            <div className="w-64 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>${order.subtotal.toFixed(2)}</span>
              </div>
              {order.discount_amount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Discount</span>
                  <span className="text-green-600">-${order.discount_amount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Shipping</span>
                <span>${order.shipping_amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tax</span>
                <span>${order.tax_amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-medium pt-2 border-t border-border">
                <span>Total</span>
                <span>${order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Order Timeline */}
      <Card>
        <CardHeader className="flex flex-row items-center gap-2">
          <History className="h-4 w-4 text-muted-foreground" />
          <CardTitle className="text-sm font-medium">Order Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <OrderTimeline orderId={order.id} initialHistory={laravelTimeline} />
        </CardContent>
      </Card>

      {/* Shipping Label and Refund */}
      <div className={`grid gap-6 ${isLaravelAuthEnabled() ? 'md:grid-cols-1' : 'md:grid-cols-2'}`}>
        {!isLaravelAuthEnabled() && (
          <ShippingLabel
            orderId={order.id}
            orderNumber={order.order_number}
            shippingAddress={order.shipping_address}
            storeName={store?.name || 'Store'}
          />
        )}
        <OrderRefund
          orderId={order.id}
          orderTotal={order.total}
          refundStatus={order.refund_status}
          refundAmount={order.refund_amount || 0}
          refundReason={order.refund_reason}
          refundedAt={order.refunded_at}
          onRefundComplete={fetchOrder}
        />
      </div>

      {order.notes && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Order Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">{order.notes}</p>
          </CardContent>
        </Card>
      )}

      <div className="flex gap-4 text-sm text-muted-foreground">
        {order.shipped_at && (
          <span>Shipped: {format(new Date(order.shipped_at), 'MMM d, yyyy')}</span>
        )}
        {order.delivered_at && (
          <span>Delivered: {format(new Date(order.delivered_at), 'MMM d, yyyy')}</span>
        )}
        {order.canceled_at && (
          <span>Canceled: {format(new Date(order.canceled_at), 'MMM d, yyyy')}</span>
        )}
      </div>
    </div>
  );
}
