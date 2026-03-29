// Theme-Aware Order Confirmation Page
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { isLaravelAuthEnabled } from '@/lib/laravelApi';
import { storefrontGetOrder } from '@/lib/laravelStorefront';
import { ThemeProvider, applyTheme, getThemeOrDefault, ThemeId } from '@/themes';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Package, MapPin, CreditCard, Truck, Home, Search, Loader2, 
  ShoppingBag, Copy, Check, Mail, Phone
} from 'lucide-react';
import { format } from 'date-fns';
import { WhatsAppOrderButton } from '@/components/storefront/WhatsAppButtons';
import {
  ThemedOrderContainer,
  ThemedSuccessHeader,
  ThemedOrderCard,
  ThemedOrderTimeline,
  getThemedButtonClass,
} from '@/components/storefront/checkout/ThemedOrderConfirmation';
import { cn } from '@/lib/utils';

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
  shipping_method_id: string | null;
  store: { name: string; slug: string; logo_url: string | null; settings: unknown } | null;
}

interface OrderItemData {
  id: string;
  name: string;
  quantity: number;
  unit_price: number;
  total: number;
}

interface ShippingMethod {
  id: string;
  name: string;
  estimated_days_min: number | null;
  estimated_days_max: number | null;
}

export default function OrderConfirmation() {
  const { storeSlug, orderId } = useParams();
  const [order, setOrder] = useState<OrderData | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItemData[]>([]);
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const themeId: ThemeId = ((order?.store?.settings as any)?.themeId as ThemeId) || 'fashion';

  useEffect(() => {
    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  useEffect(() => {
    if (order?.store) {
      applyTheme(getThemeOrDefault(themeId));
    }
  }, [order, themeId]);

  async function fetchOrder() {
    if (isLaravelAuthEnabled()) {
      try {
        const o = await storefrontGetOrder(storeSlug!, orderId!);
        setOrder({
          id: o.id,
          order_number: o.order_number,
          status: o.status,
          total: o.total,
          subtotal: o.subtotal,
          shipping_amount: o.shipping_amount,
          discount_amount: o.discount_amount,
          tax_amount: o.tax_amount,
          currency: o.currency,
          created_at: o.created_at,
          shipping_address: o.shipping_address,
          payment_method: o.payment_method,
          shipping_method_id: o.shipping_method_id,
          store: o.store,
        });
        setOrderItems(o.items || []);
      } catch {
        // order not found
      }
      setLoading(false);
      return;
    }

    const { data: orderData, error } = await supabase
      .from('orders')
      .select(`
        id, order_number, status, total, subtotal, shipping_amount, discount_amount,
        tax_amount, currency, created_at, shipping_address, payment_method, shipping_method_id,
        store:stores(name, slug, logo_url, settings)
      `)
      .eq('id', orderId)
      .maybeSingle();

    if (error || !orderData) {
      setLoading(false);
      return;
    }

    setOrder(orderData);

    // Fetch order items
    const { data: itemsData } = await supabase
      .from('order_items')
      .select('id, name, quantity, unit_price, total')
      .eq('order_id', orderId);

    setOrderItems(itemsData || []);

    // Fetch shipping method if exists
    if (orderData.shipping_method_id) {
      const { data: shippingData } = await supabase
        .from('shipping_methods')
        .select('id, name, estimated_days_min, estimated_days_max')
        .eq('id', orderData.shipping_method_id)
        .single();

      if (shippingData) setShippingMethod(shippingData);
    }

    setLoading(false);
  }

  const formatAddress = (address: unknown) => {
    if (!address || typeof address !== 'object') return null;
    const addr = address as Record<string, unknown>;
    return {
      name: addr.first_name && addr.last_name ? `${addr.first_name} ${addr.last_name}` : null,
      address: addr.address_detail || addr.address_line1,
      city: addr.city,
      phone: addr.phone,
      email: addr.email,
    };
  };

  const copyOrderNumber = () => {
    if (order) {
      navigator.clipboard.writeText(order.order_number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getEstimatedDelivery = () => {
    if (!shippingMethod?.estimated_days_min) return null;
    const minDate = new Date();
    minDate.setDate(minDate.getDate() + shippingMethod.estimated_days_min);
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + (shippingMethod.estimated_days_max || shippingMethod.estimated_days_min));
    
    return `${format(minDate, 'MMM d')} - ${format(maxDate, 'MMM d, yyyy')}`;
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
        <div className="text-center max-w-md p-8">
          <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">Order Not Found</h3>
          <p className="text-muted-foreground mb-4">We couldn't find this order.</p>
          <Button asChild>
            <Link to={storeSlug ? `/store/${storeSlug}` : '/'}>Continue Shopping</Link>
          </Button>
        </div>
      </div>
    );
  }

  const addressData = formatAddress(order.shipping_address);
  const buttonClass = getThemedButtonClass(themeId);

  return (
    <ThemeProvider initialThemeId={themeId}>
      <div id="storefront-root">
        {/* Simple Header */}
        <header className="bg-background border-b py-4">
          <div className="container mx-auto px-4 flex items-center justify-between">
            <Link to={`/store/${storeSlug}`} className="flex items-center gap-2">
              {order.store?.logo_url ? (
                <img src={order.store.logo_url} alt={order.store.name} className="h-8 object-contain" />
              ) : (
                <span className="text-xl font-bold">{order.store?.name}</span>
              )}
            </Link>
            <Button variant="ghost" size="sm" asChild>
              <Link to={`/store/${storeSlug}`}>
                <Home className="h-4 w-4 mr-2" />
                Back to Store
              </Link>
            </Button>
          </div>
        </header>

        <ThemedOrderContainer themeId={themeId}>
          {/* Success Header */}
          <ThemedSuccessHeader themeId={themeId} />

          {/* Order Number Card */}
          <ThemedOrderCard themeId={themeId} className="text-center mb-6">
            <div className="flex items-center justify-center gap-2 mb-2">
              <span className="text-sm text-muted-foreground">Order Number</span>
              <button 
                onClick={copyOrderNumber}
                className="p-1 hover:bg-muted rounded transition-colors"
                title="Copy order number"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4 text-muted-foreground" />
                )}
              </button>
            </div>
            <p className="text-2xl font-mono font-bold mb-2">{order.order_number}</p>
            <p className="text-sm text-muted-foreground">
              Placed on {format(new Date(order.created_at), 'MMMM d, yyyy \'at\' h:mm a')}
            </p>
            <div className="mt-4">
              <Badge className="bg-primary/10 text-primary border-primary/20 capitalize">
                {order.status}
              </Badge>
            </div>
          </ThemedOrderCard>

          {/* Order Timeline */}
          <ThemedOrderCard themeId={themeId} className="mb-6">
            <h3 className="text-sm font-medium mb-2 flex items-center gap-2">
              <Truck className="h-4 w-4" />
              Order Status
            </h3>
            <ThemedOrderTimeline themeId={themeId} status={order.status} />
            {getEstimatedDelivery() && (
              <p className="text-sm text-center text-muted-foreground mt-4">
                Estimated delivery: <span className="font-medium text-foreground">{getEstimatedDelivery()}</span>
              </p>
            )}
          </ThemedOrderCard>

          {/* Order Items */}
          <ThemedOrderCard themeId={themeId} className="mb-6">
            <h3 className="text-sm font-medium mb-4 flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" />
              Order Items ({orderItems.length})
            </h3>
            <div className="space-y-3">
              {orderItems.map((item) => (
                <div key={item.id} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-muted-foreground">
                      Qty: {item.quantity} × ${item.unit_price.toFixed(2)}
                    </p>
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
              {(order.discount_amount || 0) > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Discount</span>
                  <span className="text-green-600">-${order.discount_amount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  Shipping {shippingMethod && `(${shippingMethod.name})`}
                </span>
                <span>{(order.shipping_amount || 0) > 0 ? `$${order.shipping_amount.toFixed(2)}` : 'Free'}</span>
              </div>
              {(order.tax_amount || 0) > 0 && (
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
          </ThemedOrderCard>

          {/* Shipping & Payment Grid */}
          <div className="grid gap-6 md:grid-cols-2 mb-6">
            <ThemedOrderCard themeId={themeId}>
              <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Shipping Address
              </h3>
              {addressData ? (
                <div className="text-sm space-y-1">
                  {addressData.name && <p className="font-medium">{addressData.name}</p>}
                  {addressData.address && <p>{addressData.address as string}</p>}
                  {addressData.city && <p>{addressData.city as string}</p>}
                  {addressData.phone && (
                    <p className="flex items-center gap-1 text-muted-foreground">
                      <Phone className="h-3 w-3" /> {addressData.phone as string}
                    </p>
                  )}
                  {addressData.email && (
                    <p className="flex items-center gap-1 text-muted-foreground">
                      <Mail className="h-3 w-3" /> {addressData.email as string}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No shipping address</p>
              )}
            </ThemedOrderCard>

            <ThemedOrderCard themeId={themeId}>
              <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
                <CreditCard className="h-4 w-4" />
                Payment Method
              </h3>
              <p className="text-sm capitalize">
                {order.payment_method?.replace(/_/g, ' ') || 'Not specified'}
              </p>
              {order.payment_method === 'cod' && (
                <p className="text-xs text-muted-foreground mt-2">
                  Pay when you receive your order
                </p>
              )}
              {order.payment_method === 'bank_transfer' && (
                <p className="text-xs text-muted-foreground mt-2">
                  Transfer details will be sent to your email
                </p>
              )}
            </ThemedOrderCard>
          </div>

          {/* Next Steps */}
          <ThemedOrderCard themeId={themeId} className="mb-6">
            <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
              <Package className="h-4 w-4" />
              What's Next?
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-primary">•</span>
                <span>You will receive an order confirmation email shortly.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary">•</span>
                <span>Once your order ships, we'll send you tracking information.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary">•</span>
                <span>Track your order anytime using your order number.</span>
              </li>
            </ul>
          </ThemedOrderCard>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center flex-wrap">
            {(order.store?.settings as { contactInfo?: { whatsapp?: string } })?.contactInfo?.whatsapp && (
              <WhatsAppOrderButton 
                orderNumber={order.order_number}
                phoneNumber={(order.store!.settings as { contactInfo: { whatsapp: string } }).contactInfo.whatsapp}
                storeName={order.store!.name}
              />
            )}
            <Button asChild variant="outline" size="lg" className={cn(buttonClass)}>
              <Link to={`/store/${storeSlug}/track-order`}>
                <Search className="h-4 w-4 mr-2" />
                Track Your Order
              </Link>
            </Button>
            <Button asChild size="lg" className={cn(buttonClass)}>
              <Link to={`/store/${storeSlug}`}>
                <ShoppingBag className="h-4 w-4 mr-2" />
                Continue Shopping
              </Link>
            </Button>
          </div>

          {/* Order Reference */}
          <p className="text-center text-sm text-muted-foreground mt-8">
            Questions? Contact us with your order number: 
            <span className="font-mono font-medium ml-1">{order.order_number}</span>
          </p>
        </ThemedOrderContainer>
      </div>
    </ThemeProvider>
  );
}
