// Beautiful Themed Order Tracking Page for Storefronts
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { isLaravelAuthEnabled, laravelApiJson } from '@/lib/laravelApi';
import { storefrontGetStore } from '@/lib/laravelStorefront';
import { ThemeProvider, applyTheme, getThemeOrDefault, ThemeId } from '@/themes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Package, Truck, CheckCircle, Clock, Search, MapPin, Calendar,
  CreditCard, XCircle, RefreshCw, ArrowLeft, Phone, Copy,
  ChevronRight, ShoppingBag, Loader2, CheckCircle2, Box, Mail
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';

interface OrderData {
  id: string;
  order_number: string;
  status: string;
  total: number;
  subtotal: number;
  currency: string;
  created_at: string;
  paid_at: string | null;
  shipped_at: string | null;
  delivered_at: string | null;
  canceled_at: string | null;
  shipping_address: unknown;
  payment_method: string | null;
  shipping_amount: number;
  discount_amount: number;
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

const statusConfig: Record<string, { 
  icon: React.ElementType; 
  color: string; 
  bgColor: string;
  label: string; 
  description: string 
}> = {
  pending: { 
    icon: Clock, 
    color: 'text-amber-600', 
    bgColor: 'bg-amber-500/10',
    label: 'Order Placed', 
    description: 'Your order has been received and is awaiting confirmation' 
  },
  confirmed: { 
    icon: CheckCircle, 
    color: 'text-blue-600', 
    bgColor: 'bg-blue-500/10',
    label: 'Confirmed', 
    description: 'Your order has been confirmed and is being prepared' 
  },
  processing: { 
    icon: Package, 
    color: 'text-purple-600', 
    bgColor: 'bg-purple-500/10',
    label: 'Processing', 
    description: 'Your order is being carefully prepared for shipment' 
  },
  shipped: { 
    icon: Truck, 
    color: 'text-cyan-600', 
    bgColor: 'bg-cyan-500/10',
    label: 'Shipped', 
    description: 'Your order is on its way to you!' 
  },
  delivered: { 
    icon: CheckCircle2, 
    color: 'text-green-600', 
    bgColor: 'bg-green-500/10',
    label: 'Delivered', 
    description: 'Your order has been successfully delivered' 
  },
  canceled: { 
    icon: XCircle, 
    color: 'text-red-600', 
    bgColor: 'bg-red-500/10',
    label: 'Canceled', 
    description: 'This order has been canceled' 
  },
  refunded: { 
    icon: RefreshCw, 
    color: 'text-gray-600', 
    bgColor: 'bg-gray-500/10',
    label: 'Refunded', 
    description: 'This order has been refunded' 
  },
};

const statusSteps = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

export default function TrackOrderStorefront() {
  const { storeSlug, orderNumber: urlOrderNumber } = useParams();
  const [orderNumber, setOrderNumber] = useState(urlOrderNumber || '');
  const [trackEmail, setTrackEmail] = useState('');
  const [order, setOrder] = useState<OrderData | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItemData[]>([]);
  const [statusHistory, setStatusHistory] = useState<StatusHistoryItem[]>([]);
  const [store, setStore] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const { toast } = useToast();

  const themeId = ((store?.settings as any)?.themeId as ThemeId) || 'fashion';

  useEffect(() => {
    loadStore();
  }, [storeSlug]);

  useEffect(() => {
    if (store) {
      applyTheme(getThemeOrDefault(themeId));
    }
  }, [store, themeId]);

  useEffect(() => {
    // If order number is in URL, search immediately
    if (urlOrderNumber && store) {
      searchOrder(urlOrderNumber);
    }
  }, [urlOrderNumber, store]);

  async function loadStore() {
    if (isLaravelAuthEnabled()) {
      try {
        const s = await storefrontGetStore(storeSlug!);
        setStore({ id: s.id, name: s.name, slug: s.slug, logo_url: s.logo_url, settings: s.settings ?? {} });
      } catch { /* not found */ }
      setLoading(false);
      return;
    }

    const { data: storeData } = await supabase
      .from('stores')
      .select('id, name, slug, logo_url, settings')
      .eq('slug', storeSlug)
      .maybeSingle();

    if (storeData) setStore(storeData);
    setLoading(false);
  }

  async function searchOrder(searchNumber?: string) {
    const numberToSearch = (searchNumber || orderNumber).trim().toUpperCase();
    if (!numberToSearch || !store) return;

    setSearching(true);
    setSearched(true);

    if (isLaravelAuthEnabled()) {
      try {
        const qs = new URLSearchParams({ email: trackEmail });
        const res = await laravelApiJson<{
          data: {
            id: string;
            order_number: string;
            status: string;
            total: number;
            subtotal: number;
            currency: string;
            created_at: string;
            paid_at: string | null;
            shipped_at: string | null;
            delivered_at: string | null;
            canceled_at: string | null;
            shipping_address: unknown;
            payment_method: string | null;
            shipping_amount: number;
            discount_amount: number;
            items?: Array<{ id: string; name: string; quantity: number; unit_price: number; total: number }>;
          };
        }>(`/api/v1/storefront/stores/${store.slug}/orders/track/${numberToSearch}?${qs}`);
        setOrder(res.data);
        setOrderItems(res.data.items || []);
        setStatusHistory([]);
      } catch {
        setOrder(null);
        setOrderItems([]);
        setStatusHistory([]);
      }
      setSearching(false);
      return;
    }

    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .select(`
        id, order_number, status, total, subtotal, currency, created_at, paid_at,
        shipped_at, delivered_at, canceled_at, shipping_address, payment_method,
        shipping_amount, discount_amount
      `)
      .eq('store_id', store.id)
      .eq('order_number', numberToSearch)
      .maybeSingle();

    if (orderError || !orderData) {
      setOrder(null);
      setOrderItems([]);
      setStatusHistory([]);
      setSearching(false);
      if (orderError) {
        toast({ variant: 'destructive', title: 'Error', description: orderError.message });
      }
      return;
    }

    setOrder(orderData);

    // Fetch order items and status history in parallel
    const [itemsRes, historyRes] = await Promise.all([
      supabase
        .from('order_items')
        .select('id, name, quantity, unit_price, total')
        .eq('order_id', orderData.id),
      supabase
        .from('order_status_history')
        .select('id, status, notes, created_at')
        .eq('order_id', orderData.id)
        .order('created_at', { ascending: true })
    ]);

    setOrderItems(itemsRes.data || []);
    setStatusHistory(historyRes.data || []);
    setSearching(false);
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    searchOrder();
  };

  const formatAddress = (address: unknown) => {
    if (!address || typeof address !== 'object') return null;
    const addr = address as Record<string, unknown>;
    const parts = [
      addr.address_line1,
      addr.city,
      addr.country
    ].filter(Boolean);
    return parts.join(', ');
  };

  const getCurrentStep = (status: string) => {
    if (status === 'canceled' || status === 'refunded') return -1;
    return statusSteps.indexOf(status);
  };

  const copyOrderNumber = () => {
    if (order) {
      navigator.clipboard.writeText(order.order_number);
      toast({ title: 'Copied!', description: 'Order number copied to clipboard' });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!store) {
    return <div className="min-h-screen flex items-center justify-center">Store not found</div>;
  }

  return (
    <ThemeProvider>
      <div id="storefront-root" className="min-h-screen bg-background">
        {/* Header */}
        <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <Link 
                to={`/store/${storeSlug}`}
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Back to Store</span>
              </Link>
              <Link to={`/store/${storeSlug}`} className="text-xl font-bold">
                {store.name}
              </Link>
              <div className="w-20" />
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8 lg:py-12">
          <div className="max-w-3xl mx-auto">
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-8"
            >
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Package className="h-8 w-8 text-primary" />
              </div>
              <h1 className="text-3xl font-bold mb-2">Track Your Order</h1>
              <p className="text-muted-foreground">
                Enter your order number to see real-time updates
              </p>
            </motion.div>

            {/* Search Form */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="mb-8">
                <CardContent className="pt-6">
                  <form onSubmit={handleSubmit} className="flex gap-3 flex-wrap">
                    {isLaravelAuthEnabled() && (
                      <div className="relative flex-1 min-w-[200px]">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          type="email"
                          placeholder="Email used at checkout"
                          value={trackEmail}
                          onChange={(e) => setTrackEmail(e.target.value)}
                          className="pl-10 h-12"
                          required
                        />
                      </div>
                    )}
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Enter order number (e.g., ORD-XXXXX)"
                        value={orderNumber}
                        onChange={(e) => setOrderNumber(e.target.value)}
                        className="pl-10 h-12"
                      />
                    </div>
                    <Button type="submit" size="lg" disabled={searching} className="h-12 px-6">
                      {searching ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        'Track'
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </motion.div>

            {/* Order Not Found */}
            <AnimatePresence>
              {searched && !order && !searching && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                >
                  <Card>
                    <CardContent className="py-12 text-center">
                      <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                        <ShoppingBag className="h-8 w-8 text-muted-foreground" />
                      </div>
                      <h3 className="text-lg font-semibold mb-2">Order Not Found</h3>
                      <p className="text-muted-foreground mb-6">
                        We couldn't find an order with that number. Please check and try again.
                      </p>
                      <Button asChild variant="outline">
                        <Link to={`/store/${storeSlug}/products`}>
                          Continue Shopping
                          <ChevronRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Order Details */}
            <AnimatePresence>
              {order && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  {/* Order Header */}
                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h2 className="text-lg font-semibold">Order #{order.order_number}</h2>
                            <button 
                              onClick={copyOrderNumber}
                              className="p-1 hover:bg-muted rounded transition-colors"
                            >
                              <Copy className="h-4 w-4 text-muted-foreground" />
                            </button>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Placed {formatDistanceToNow(new Date(order.created_at), { addSuffix: true })}
                          </p>
                        </div>
                        <Badge className={`${statusConfig[order.status]?.bgColor} ${statusConfig[order.status]?.color} border-0 px-3 py-1`}>
                          {statusConfig[order.status]?.label || order.status}
                        </Badge>
                      </div>

                      {/* Visual Progress Timeline */}
                      {order.status !== 'canceled' && order.status !== 'refunded' && (
                        <div className="mb-6">
                          <div className="relative flex justify-between">
                            {/* Progress Line Background */}
                            <div className="absolute top-5 left-0 right-0 h-1 bg-muted rounded-full" />
                            {/* Progress Line Active */}
                            <motion.div 
                              className="absolute top-5 left-0 h-1 bg-primary rounded-full"
                              initial={{ width: 0 }}
                              animate={{ 
                                width: `${(getCurrentStep(order.status) / (statusSteps.length - 1)) * 100}%` 
                              }}
                              transition={{ duration: 0.8, ease: "easeOut" }}
                            />
                            
                            {statusSteps.map((step, index) => {
                              const config = statusConfig[step];
                              const Icon = config.icon;
                              const isActive = index <= getCurrentStep(order.status);
                              const isCurrent = index === getCurrentStep(order.status);
                              
                              return (
                                <div key={step} className="relative flex flex-col items-center z-10 flex-1">
                                  <motion.div 
                                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                                      isActive 
                                        ? 'bg-primary text-primary-foreground shadow-lg' 
                                        : 'bg-muted text-muted-foreground'
                                    } ${isCurrent ? 'ring-4 ring-primary/20' : ''}`}
                                    initial={isActive ? { scale: 0.8 } : {}}
                                    animate={isActive ? { scale: 1 } : {}}
                                    transition={{ delay: index * 0.1 }}
                                  >
                                    <Icon className="h-5 w-5" />
                                  </motion.div>
                                  <span className={`text-xs mt-2 text-center font-medium ${
                                    isActive ? 'text-foreground' : 'text-muted-foreground'
                                  }`}>
                                    {config.label}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Current Status Description */}
                      <div className={`rounded-xl p-4 ${statusConfig[order.status]?.bgColor}`}>
                        <div className="flex items-center gap-3">
                          {(() => {
                            const Icon = statusConfig[order.status]?.icon || Package;
                            return <Icon className={`h-5 w-5 ${statusConfig[order.status]?.color}`} />;
                          })()}
                          <p className={`font-medium ${statusConfig[order.status]?.color}`}>
                            {statusConfig[order.status]?.description}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Timeline */}
                  {statusHistory.length > 0 && (
                    <Card>
                      <CardContent className="pt-6">
                        <h3 className="font-semibold mb-4 flex items-center gap-2">
                          <Clock className="h-4 w-4 text-primary" />
                          Order Timeline
                        </h3>
                        <div className="relative">
                          {/* Timeline Line */}
                          <div className="absolute left-[15px] top-2 bottom-2 w-0.5 bg-border" />
                          
                          <div className="space-y-4">
                            {statusHistory.map((entry, index) => {
                              const config = statusConfig[entry.status] || statusConfig.pending;
                              const Icon = config.icon;
                              const isLast = index === statusHistory.length - 1;
                              
                              return (
                                <motion.div 
                                  key={entry.id} 
                                  className="relative flex gap-4 pl-0"
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: index * 0.1 }}
                                >
                                  <div className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center ${
                                    isLast ? 'bg-primary text-primary-foreground' : config.bgColor
                                  }`}>
                                    <Icon className={`h-4 w-4 ${isLast ? '' : config.color}`} />
                                  </div>
                                  <div className="flex-1 pb-4">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <span className={`font-medium ${isLast ? 'text-primary' : 'text-foreground'}`}>
                                        {config.label}
                                      </span>
                                      {isLast && (
                                        <Badge variant="secondary" className="text-xs">Current</Badge>
                                      )}
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                      {format(new Date(entry.created_at), 'MMM d, yyyy • h:mm a')}
                                    </p>
                                    {entry.notes && (
                                      <p className="text-sm text-muted-foreground mt-1 bg-muted/50 rounded px-2 py-1">
                                        {entry.notes}
                                      </p>
                                    )}
                                  </div>
                                </motion.div>
                              );
                            })}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Order Items & Details */}
                  <div className="grid gap-6 md:grid-cols-2">
                    {/* Items */}
                    <Card>
                      <CardContent className="pt-6">
                        <h3 className="font-semibold mb-4 flex items-center gap-2">
                          <Box className="h-4 w-4 text-primary" />
                          Order Items
                        </h3>
                        <div className="space-y-3">
                          {orderItems.map((item) => (
                            <div key={item.id} className="flex justify-between items-start gap-3 py-2">
                              <div className="flex-1">
                                <p className="font-medium text-sm">{item.name}</p>
                                <p className="text-xs text-muted-foreground">
                                  Qty: {item.quantity} × ${item.unit_price.toFixed(2)}
                                </p>
                              </div>
                              <p className="font-medium text-sm">${item.total.toFixed(2)}</p>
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
                            <div className="flex justify-between text-primary">
                              <span>Discount</span>
                              <span>-${order.discount_amount.toFixed(2)}</span>
                            </div>
                          )}
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Shipping</span>
                            <span>{order.shipping_amount === 0 ? 'Free' : `$${order.shipping_amount.toFixed(2)}`}</span>
                          </div>
                          <Separator />
                          <div className="flex justify-between font-semibold">
                            <span>Total</span>
                            <span>${order.total.toFixed(2)}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Delivery Info */}
                    <Card>
                      <CardContent className="pt-6 space-y-6">
                        <div>
                          <h3 className="font-semibold mb-3 flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-primary" />
                            Delivery Address
                          </h3>
                          {order.shipping_address ? (
                            <p className="text-sm text-muted-foreground">
                              {formatAddress(order.shipping_address)}
                            </p>
                          ) : (
                            <p className="text-sm text-muted-foreground">No address provided</p>
                          )}
                        </div>
                        
                        <div>
                          <h3 className="font-semibold mb-3 flex items-center gap-2">
                            <CreditCard className="h-4 w-4 text-primary" />
                            Payment Method
                          </h3>
                          <p className="text-sm text-muted-foreground capitalize">
                            {order.payment_method === 'cod' ? 'Cash on Delivery' : order.payment_method || 'Not specified'}
                          </p>
                        </div>

                        <div>
                          <h3 className="font-semibold mb-3 flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-primary" />
                            Order Date
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {format(new Date(order.created_at), 'EEEE, MMMM d, yyyy')}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Help Section */}
                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div>
                          <h3 className="font-semibold mb-1">Need Help?</h3>
                          <p className="text-sm text-muted-foreground">
                            Contact us if you have any questions about your order
                          </p>
                        </div>
                        <div className="flex gap-3">
                          <Button variant="outline" asChild>
                            <Link to={`/store/${storeSlug}/products`}>
                              Continue Shopping
                            </Link>
                          </Button>
                          {(store?.settings as any)?.whatsappNumber && (
                            <Button asChild>
                              <a 
                                href={`https://wa.me/${(store.settings as any).whatsappNumber.replace(/[\s\-\(\)]/g, '')}?text=${encodeURIComponent(`Hi! I have a question about order #${order.order_number}`)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <Phone className="h-4 w-4 mr-2" />
                                Contact Us
                              </a>
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </ThemeProvider>
  );
}
