import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { CheckCircle, Package, MapPin, CreditCard, Truck, Home, Search, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { WhatsAppOrderButton } from '@/components/storefront/WhatsAppButtons';

interface OrderData {
  id: string;
  order_number: string;
  status: string;
  total: number;
  subtotal: number;
  shipping_amount: number;
  discount_amount: number;
  tax_amount: number;
  currency: string;
  created_at: string;
  shipping_address: unknown;
  payment_method: string | null;
  store: { name: string; slug: string; settings: unknown } | null;
}

interface OrderItemData {
  id: string;
  name: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export default function OrderConfirmation() {
  const { storeSlug, orderId } = useParams();
  const [order, setOrder] = useState<OrderData | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItemData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  async function fetchOrder() {
    const { data: orderData, error } = await supabase
      .from('orders')
      .select(`
        id, order_number, status, total, subtotal, shipping_amount, discount_amount,
        tax_amount, currency, created_at, shipping_address, payment_method,
        store:stores(name, slug, settings)
      `)
      .eq('id', orderId)
      .maybeSingle();

    if (error || !orderData) {
      setLoading(false);
      return;
    }

    setOrder(orderData);

    const { data: itemsData } = await supabase
      .from('order_items')
      .select('id, name, quantity, unit_price, total')
      .eq('order_id', orderId);

    setOrderItems(itemsData || []);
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

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="py-12 text-center">
            <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">Order Not Found</h3>
            <p className="text-muted-foreground mb-4">We couldn't find this order.</p>
            <Button asChild>
              <Link to={storeSlug ? `/store/${storeSlug}` : '/'}>Continue Shopping</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-3xl mx-auto px-4 py-8">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Order Confirmed!</h1>
          <p className="text-muted-foreground">
            Thank you for your purchase. Your order has been received.
          </p>
        </div>

        {/* Order Number Card */}
        <Card className="mb-6">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-xl">Order #{order.order_number}</CardTitle>
            <CardDescription>
              Placed on {format(new Date(order.created_at), 'MMMM d, yyyy \'at\' h:mm a')}
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Badge className="bg-blue-500/10 text-blue-600 border-blue-500/20 capitalize">
              {order.status}
            </Badge>
          </CardContent>
        </Card>

        {/* Order Items */}
        <Card className="mb-6">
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
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>${order.subtotal.toFixed(2)}</span>
              </div>
              {order.discount_amount > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Discount</span>
                  <span className="text-green-600">-${order.discount_amount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>${order.shipping_amount.toFixed(2)}</span>
              </div>
              {order.tax_amount > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax</span>
                  <span>${order.tax_amount.toFixed(2)}</span>
                </div>
              )}
              <Separator className="my-2" />
              <div className="flex justify-between font-medium text-lg">
                <span>Total</span>
                <span>${order.total.toFixed(2)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Shipping & Payment */}
        <div className="grid gap-6 md:grid-cols-2 mb-6">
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
                <CreditCard className="h-4 w-4" />
                Payment Method
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm capitalize">{order.payment_method?.replace(/_/g, ' ') || 'Not specified'}</p>
            </CardContent>
          </Card>
        </div>

        {/* What's Next */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Truck className="h-4 w-4" />
              What's Next?
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>• You will receive an email confirmation shortly.</p>
            <p>• Once your order ships, we'll send you tracking information.</p>
            <p>• Track your order anytime using your order number.</p>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center flex-wrap">
          {(order.store?.settings as { contactInfo?: { whatsapp?: string } })?.contactInfo?.whatsapp && (
            <WhatsAppOrderButton 
              orderNumber={order.order_number}
              phoneNumber={(order.store.settings as { contactInfo: { whatsapp: string } }).contactInfo.whatsapp}
              storeName={order.store.name}
            />
          )}
          <Button asChild variant="outline" size="lg">
            <Link to="/track-order">
              <Search className="h-4 w-4 mr-2" />
              Track Your Order
            </Link>
          </Button>
          <Button asChild size="lg">
            <Link to={storeSlug ? `/store/${storeSlug}` : '/'}>
              <Home className="h-4 w-4 mr-2" />
              Continue Shopping
            </Link>
          </Button>
        </div>

        {/* Order Number for Reference */}
        <p className="text-center text-sm text-muted-foreground mt-6">
          Save your order number: <span className="font-mono font-medium">{order.order_number}</span>
        </p>
      </div>
    </div>
  );
}
