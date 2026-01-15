import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Package, Truck, CheckCircle, Clock, Search, MapPin, Calendar, CreditCard, ExternalLink, XCircle, RefreshCw, History } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { Link } from 'react-router-dom';

interface OrderData {
  id: string;
  order_number: string;
  status: string;
  total: number;
  currency: string;
  created_at: string;
  paid_at: string | null;
  shipped_at: string | null;
  delivered_at: string | null;
  canceled_at: string | null;
  shipping_address: unknown;
  payment_method: string | null;
  shipping_amount: number;
  store: { name: string; slug: string } | null;
}

interface ShippingLabelData {
  carrier: string;
  tracking_number: string | null;
}

interface OrderItemData {
  id: string;
  name: string;
  quantity: number;
  unit_price: number;
  total: number;
}

interface StatusHistoryItem {
  id: string;
  status: string;
  notes: string | null;
  created_at: string;
}

const statusConfig: Record<string, { icon: React.ElementType; color: string; label: string; description: string }> = {
  pending: { icon: Clock, color: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20', label: 'Pending', description: 'Order received, awaiting confirmation' },
  confirmed: { icon: CheckCircle, color: 'bg-blue-500/10 text-blue-600 border-blue-500/20', label: 'Confirmed', description: 'Order confirmed, preparing for shipment' },
  processing: { icon: Package, color: 'bg-purple-500/10 text-purple-600 border-purple-500/20', label: 'Processing', description: 'Order is being prepared' },
  shipped: { icon: Truck, color: 'bg-cyan-500/10 text-cyan-600 border-cyan-500/20', label: 'Shipped', description: 'Order is on its way' },
  delivered: { icon: CheckCircle, color: 'bg-green-500/10 text-green-600 border-green-500/20', label: 'Delivered', description: 'Order has been delivered' },
  canceled: { icon: XCircle, color: 'bg-red-500/10 text-red-600 border-red-500/20', label: 'Canceled', description: 'Order was canceled' },
  refunded: { icon: RefreshCw, color: 'bg-gray-500/10 text-gray-600 border-gray-500/20', label: 'Refunded', description: 'Order has been refunded' },
};

const statusSteps = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

export default function TrackOrder() {
  const [orderNumber, setOrderNumber] = useState('');
  const [order, setOrder] = useState<OrderData | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItemData[]>([]);
  const [shippingLabel, setShippingLabel] = useState<ShippingLabelData | null>(null);
  const [statusHistory, setStatusHistory] = useState<StatusHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const { toast } = useToast();

  async function searchOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!orderNumber.trim()) return;

    setLoading(true);
    setSearched(true);

    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .select(`
        id, order_number, status, total, currency, created_at, paid_at,
        shipped_at, delivered_at, canceled_at, shipping_address, payment_method,
        shipping_amount, store:stores(name, slug)
      `)
      .eq('order_number', orderNumber.trim().toUpperCase())
      .maybeSingle();

    if (orderError || !orderData) {
      setOrder(null);
      setOrderItems([]);
      setShippingLabel(null);
      setStatusHistory([]);
      setLoading(false);
      if (orderError) {
        toast({ variant: 'destructive', title: 'Error', description: orderError.message });
      }
      return;
    }

    setOrder(orderData);

    // Fetch order items
    const { data: itemsData } = await supabase
      .from('order_items')
      .select('id, name, quantity, unit_price, total')
      .eq('order_id', orderData.id);

    setOrderItems(itemsData || []);

    // Fetch shipping label if exists
    const { data: labelData } = await supabase
      .from('shipping_labels')
      .select('carrier, tracking_number')
      .eq('order_id', orderData.id)
      .maybeSingle();

    setShippingLabel(labelData);

    // Fetch status history for timeline
    const { data: historyData } = await supabase
      .from('order_status_history')
      .select('id, status, notes, created_at')
      .eq('order_id', orderData.id)
      .order('created_at', { ascending: false });

    setStatusHistory(historyData || []);
    setLoading(false);
  }

  const formatAddress = (address: unknown) => {
    if (!address || typeof address !== 'object') return null;
    const addr = address as Record<string, unknown>;
    return [
      addr.first_name && addr.last_name ? `${addr.first_name} ${addr.last_name}` : null,
      addr.address_line1,
      addr.address_line2,
      [addr.city, addr.state, addr.postal_code].filter(Boolean).join(', '),
      addr.country
    ].filter(Boolean).join('\n');
  };

  const getTrackingUrl = (carrier: string, trackingNumber: string) => {
    const urls: Record<string, string> = {
      fedex: `https://www.fedex.com/fedextrack/?trknbr=${trackingNumber}`,
      ups: `https://www.ups.com/track?tracknum=${trackingNumber}`,
      usps: `https://tools.usps.com/go/TrackConfirmAction?tLabels=${trackingNumber}`,
      dhl: `https://www.dhl.com/en/express/tracking.html?AWB=${trackingNumber}`,
    };
    return urls[carrier.toLowerCase()] || null;
  };

  const getCurrentStep = (status: string) => {
    if (status === 'canceled' || status === 'refunded') return -1;
    return statusSteps.indexOf(status);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-4xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Track Your Order</h1>
          <p className="text-muted-foreground">Enter your order number to see the latest status and shipping details</p>
        </div>

        <Card className="mb-8">
          <CardContent className="pt-6">
            <form onSubmit={searchOrder} className="flex gap-4">
              <Input
                placeholder="Enter order number (e.g., ORD-123456)"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                className="flex-1"
              />
              <Button type="submit" disabled={loading}>
                <Search className="h-4 w-4 mr-2" />
                {loading ? 'Searching...' : 'Track Order'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {searched && !order && !loading && (
          <Card>
            <CardContent className="py-12 text-center">
              <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">Order Not Found</h3>
              <p className="text-muted-foreground">
                We couldn't find an order with that number. Please check and try again.
              </p>
            </CardContent>
          </Card>
        )}

        {order && (
          <div className="space-y-6">
            {/* Order Status Card */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">Order #{order.order_number}</CardTitle>
                    <CardDescription>
                      Placed on {format(new Date(order.created_at), 'MMMM d, yyyy')}
                      {order.store && (
                        <> from <Link to={`/store/${order.store.slug}`} className="text-primary hover:underline">{order.store.name}</Link></>
                      )}
                    </CardDescription>
                  </div>
                  <Badge className={statusConfig[order.status]?.color || ''}>
                    {statusConfig[order.status]?.label || order.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {/* Progress Steps */}
                {order.status !== 'canceled' && order.status !== 'refunded' && (
                  <div className="mb-6">
                    <div className="flex justify-between relative">
                      <div className="absolute top-4 left-0 right-0 h-0.5 bg-muted" />
                      <div 
                        className="absolute top-4 left-0 h-0.5 bg-primary transition-all" 
                        style={{ width: `${(getCurrentStep(order.status) / (statusSteps.length - 1)) * 100}%` }}
                      />
                      {statusSteps.map((step, index) => {
                        const config = statusConfig[step];
                        const Icon = config.icon;
                        const isActive = index <= getCurrentStep(order.status);
                        const isCurrent = index === getCurrentStep(order.status);
                        return (
                          <div key={step} className="relative flex flex-col items-center z-10">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              isActive ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                            } ${isCurrent ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''}`}>
                              <Icon className="h-4 w-4" />
                            </div>
                            <span className={`text-xs mt-2 ${isActive ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
                              {config.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="bg-muted/50 rounded-lg p-4 text-center">
                  <p className="text-muted-foreground">
                    {statusConfig[order.status]?.description || 'Status unknown'}
                  </p>
                </div>

                {/* Key Dates */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                  <div className="text-center p-3 rounded-lg bg-muted/30">
                    <Calendar className="h-4 w-4 mx-auto text-muted-foreground mb-1" />
                    <p className="text-xs text-muted-foreground">Ordered</p>
                    <p className="text-sm font-medium">{format(new Date(order.created_at), 'MMM d')}</p>
                  </div>
                  {order.paid_at && (
                    <div className="text-center p-3 rounded-lg bg-muted/30">
                      <CreditCard className="h-4 w-4 mx-auto text-muted-foreground mb-1" />
                      <p className="text-xs text-muted-foreground">Paid</p>
                      <p className="text-sm font-medium">{format(new Date(order.paid_at), 'MMM d')}</p>
                    </div>
                  )}
                  {order.shipped_at && (
                    <div className="text-center p-3 rounded-lg bg-muted/30">
                      <Truck className="h-4 w-4 mx-auto text-muted-foreground mb-1" />
                      <p className="text-xs text-muted-foreground">Shipped</p>
                      <p className="text-sm font-medium">{format(new Date(order.shipped_at), 'MMM d')}</p>
                    </div>
                  )}
                  {order.delivered_at && (
                    <div className="text-center p-3 rounded-lg bg-muted/30">
                      <CheckCircle className="h-4 w-4 mx-auto text-green-600 mb-1" />
                      <p className="text-xs text-muted-foreground">Delivered</p>
                      <p className="text-sm font-medium">{format(new Date(order.delivered_at), 'MMM d')}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Shipping & Tracking */}
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Shipping Address
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {order.shipping_address ? (
                    <p className="text-sm whitespace-pre-line">{formatAddress(order.shipping_address)}</p>
                  ) : (
                    <p className="text-sm text-muted-foreground">No shipping address</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Truck className="h-4 w-4" />
                    Tracking Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {shippingLabel && shippingLabel.tracking_number ? (
                    <div className="space-y-2">
                      <p className="text-sm">
                        <span className="text-muted-foreground">Carrier:</span>{' '}
                        <span className="font-medium capitalize">{shippingLabel.carrier}</span>
                      </p>
                      <p className="text-sm">
                        <span className="text-muted-foreground">Tracking #:</span>{' '}
                        <span className="font-mono font-medium">{shippingLabel.tracking_number}</span>
                      </p>
                      {getTrackingUrl(shippingLabel.carrier, shippingLabel.tracking_number) && (
                        <Button asChild size="sm" variant="outline" className="mt-2">
                          <a 
                            href={getTrackingUrl(shippingLabel.carrier, shippingLabel.tracking_number)!} 
                            target="_blank" 
                            rel="noopener noreferrer"
                          >
                            <ExternalLink className="h-3 w-3 mr-2" />
                            Track Package
                          </a>
                        </Button>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {order.status === 'shipped' || order.status === 'delivered' 
                        ? 'Tracking information not available'
                        : 'Tracking details will appear once shipped'}
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Order Items */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Package className="h-4 w-4" />
                  Order Items
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {orderItems.map((item) => (
                    <div key={item.id} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-muted-foreground">Qty: {item.quantity} × ${item.unit_price.toFixed(2)}</p>
                      </div>
                      <p className="font-medium">${item.total.toFixed(2)}</p>
                    </div>
                  ))}
                </div>
                <Separator className="my-4" />
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping</span>
                    <span>${order.shipping_amount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-medium text-lg">
                    <span>Total</span>
                    <span>${order.total.toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Status Timeline */}
            {statusHistory.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <History className="h-4 w-4" />
                    Order Timeline
                  </CardTitle>
                  <CardDescription>Complete history of your order status updates</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="relative space-y-0">
                    {statusHistory.map((entry, index) => {
                      const config = statusConfig[entry.status] || statusConfig.pending;
                      const Icon = config.icon;
                      const isFirst = index === 0;
                      const isLast = index === statusHistory.length - 1;
                      
                      return (
                        <div key={entry.id} className="relative flex gap-4 pb-6 last:pb-0">
                          {/* Timeline line */}
                          {!isLast && (
                            <div className="absolute left-4 top-8 bottom-0 w-0.5 bg-border" />
                          )}
                          
                          {/* Icon */}
                          <div className={`relative z-10 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${
                            isFirst ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                          }`}>
                            <Icon className="h-4 w-4" />
                          </div>
                          
                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className={`font-medium ${isFirst ? 'text-foreground' : 'text-muted-foreground'}`}>
                                  {config.label}
                                </span>
                                {isFirst && (
                                  <Badge variant="secondary" className="text-xs">Current</Badge>
                                )}
                              </div>
                              <span className="text-xs text-muted-foreground whitespace-nowrap">
                                {formatDistanceToNow(new Date(entry.created_at), { addSuffix: true })}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {format(new Date(entry.created_at), 'MMM d, yyyy \'at\' h:mm a')}
                            </p>
                            {entry.notes && (
                              <p className="text-sm text-muted-foreground mt-2 bg-muted/50 rounded p-2">
                                {entry.notes}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Payment Method */}
            {order.payment_method && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <CreditCard className="h-4 w-4" />
                    Payment Method
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm capitalize">{order.payment_method.replace(/_/g, ' ')}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {order.paid_at ? 'Payment received' : 'Payment pending'}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
