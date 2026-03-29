// Simplified Checkout Page - Lebanon Only
// Now uses secure atomic order creation with stock validation and idempotency
import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { isLaravelAuthEnabled, laravelApiJson } from '@/lib/laravelApi';
import { storefrontGetStore } from '@/lib/laravelStorefront';
import { ThemeProvider, applyTheme, getThemeOrDefault, ThemeId } from '@/themes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { CartProvider, useCart } from '@/hooks/useCart';
import { useCheckoutValidation } from '@/hooks/useCheckoutValidation';
import { useSecureCheckout } from '@/hooks/useSecureCheckout';
import { useAbandonedCart } from '@/hooks/useAbandonedCart';
import { useToast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Loader2, Lock, ArrowLeft, CreditCard, Truck, ShieldCheck, 
  CheckCircle2, Package, MapPin, Phone, Mail, User, Banknote,
  ChevronRight, ShoppingBag, AlertCircle, Tag, X, Check
} from 'lucide-react';
import { getMerchantWhatsAppUrl, shouldSendWhatsAppNotification } from '@/lib/whatsappNotifications';

interface CheckoutState {
  shippingMethod?: string;
  promoCode?: string;
  discountAmount?: number;
  shippingCost?: number;
}

// Lebanese cities/regions for quick selection
const LEBANON_REGIONS = [
  'Beirut',
  'Mount Lebanon',
  'North Lebanon',
  'South Lebanon',
  'Bekaa',
  'Nabatieh',
  'Akkar',
  'Baalbek-Hermel',
];

function CheckoutContent() {
  const { storeSlug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const checkoutState = location.state as CheckoutState || {};
  
  const [store, setStore] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [processingOrder, setProcessingOrder] = useState(false); // Full checkout process state
  const { cartItems, cartTotal, clearCart } = useCart();
  const { validateCheckout, lastValidation } = useCheckoutValidation();
  const { createOrder, submitting, error: checkoutError } = useSecureCheckout(store?.id);
  const themeId = ((store?.settings as any)?.themeId as ThemeId) || 'fashion';
  
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    region: '',
    address: '',
    notes: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');

  // Abandoned cart tracking
  const { markAsRecovered } = useAbandonedCart({
    storeId: store?.id,
    storeSlug: storeSlug || '',
    customerEmail: formData.email,
    customerName: formData.fullName,
    currency: (store?.settings as any)?.currency || 'USD',
  });

  // Coupon state
  const [couponCode, setCouponCode] = useState(checkoutState.promoCode || '');
  const [couponLoading, setCouponLoading] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountType: string;
    discountValue: number;
    minimumOrder: number | null;
  } | null>(null);
  const [couponError, setCouponError] = useState('');

  // Get currency from store settings
  const storeSettings = store?.settings as any;
  const currency = storeSettings?.currency || 'USD';
  const currencySymbol = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : currency === 'LBP' ? 'LBP ' : '$';

  // Calculate discount from applied coupon
  const calculateDiscount = () => {
    if (!appliedCoupon) return checkoutState.discountAmount || 0;
    if (appliedCoupon.minimumOrder && cartTotal < appliedCoupon.minimumOrder) return 0;
    if (appliedCoupon.discountType === 'percentage') {
      return (cartTotal * appliedCoupon.discountValue) / 100;
    }
    return Math.min(appliedCoupon.discountValue, cartTotal);
  };

  const shippingCost = checkoutState.shippingCost || 5;
  const discountAmount = calculateDiscount();
  const total = cartTotal - discountAmount + shippingCost;

  // Apply coupon code
  const applyCoupon = async () => {
    if (!couponCode.trim() || !store?.id) return;
    setCouponLoading(true);
    setCouponError('');

    try {
      if (isLaravelAuthEnabled()) {
        const res = await laravelApiJson<{
          valid: boolean;
          error?: string;
          discount_type?: string;
          discount_value?: number;
          minimum_order?: number | null;
        }>(`/api/v1/storefront/stores/${store.id}/discounts/validate`, {
          method: 'POST',
          body: JSON.stringify({ code: couponCode.trim().toUpperCase() }),
        });
        if (res.valid && res.discount_type && res.discount_value != null) {
          setAppliedCoupon({
            code: couponCode.trim().toUpperCase(),
            discountType: res.discount_type,
            discountValue: res.discount_value,
            minimumOrder: res.minimum_order,
          });
          setCouponCode('');
        } else {
          setCouponError(res.error || 'Invalid coupon code');
        }
        return;
      }

      const { data, error } = await supabase.rpc('validate_discount_code', {
        _store_id: store.id,
        _code: couponCode.trim().toUpperCase(),
      });

      if (error) throw error;

      const result = data as any;
      if (result?.valid) {
        setAppliedCoupon({
          code: couponCode.trim().toUpperCase(),
          discountType: result.discount_type,
          discountValue: result.discount_value,
          minimumOrder: result.minimum_order,
        });
        setCouponCode('');
      } else {
        setCouponError(result?.error || 'Invalid coupon code');
      }
    } catch (err: any) {
      setCouponError('Failed to validate coupon');
    } finally {
      setCouponLoading(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponError('');
  };

  useEffect(() => {
    if (storeSlug) loadStore();
  }, [storeSlug]);

  useEffect(() => {
    if (store) {
      applyTheme(getThemeOrDefault(themeId));
    }
  }, [store, themeId]);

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
      .single();

    if (storeData) setStore(storeData);
    setLoading(false);
  }

  const validateBeforeSubmit = async (): Promise<boolean> => {
    if (!store) return false;
    
    const result = await validateCheckout(store.id, cartItems, {
      shippingMethodId: checkoutState.shippingMethod,
      discountCode: checkoutState.promoCode,
    });
    
    if (!result.valid) {
      result.errors.forEach(error => {
        toast({
          title: 'Validation Error',
          description: error,
          variant: 'destructive',
        });
      });
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0 || submitting || processingOrder) return;

    // Basic validation
    if (!formData.fullName || !formData.phone || !formData.region || !formData.address) {
      toast({
        title: 'Missing Information',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    setProcessingOrder(true); // Start full processing state

    try {
      // Validate prices server-side first
      const isValid = await validateBeforeSubmit();
      if (!isValid) {
        return;
      }

      const serverCalc = lastValidation?.calculation;
      const finalSubtotal = serverCalc?.subtotal ?? cartTotal;
      const finalShipping = serverCalc?.shippingAmount ?? shippingCost;
      const finalDiscount = serverCalc?.discountAmount ?? discountAmount;
      const finalTotal = serverCalc?.total ?? total;

      // Parse full name into first/last
      const nameParts = formData.fullName.trim().split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';

      // Use secure atomic order creation
      const result = await createOrder(
        cartItems.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
        })),
        {
          subtotal: finalSubtotal,
          total: finalTotal,
          shippingAmount: finalShipping,
          discountAmount: finalDiscount,
          taxAmount: serverCalc?.taxAmount ?? 0,
          paymentMethod: paymentMethod,
          shippingMethodId: checkoutState.shippingMethod,
          notes: formData.notes,
          shippingAddress: {
            first_name: firstName,
            last_name: lastName,
            email: formData.email || undefined,
            phone: formData.phone,
            address_line1: formData.address,
            city: formData.region,
            state: formData.region,
            postal_code: '',
            country: 'Lebanon',
          },
          discountCode: appliedCoupon?.code,
        },
        {
          email: formData.email || `guest_${Date.now()}@guest.local`,
          firstName,
          lastName,
          phone: formData.phone,
        },
      );

      if (!result.success) {
        // Show specific error messages for stock issues
        if (result.errors && result.errors.length > 0) {
          result.errors.forEach(err => {
            toast({
              title: 'Order Failed',
              description: err,
              variant: 'destructive',
            });
          });
        } else {
          toast({
            title: 'Order Failed',
            description: result.error || 'Failed to place order. Please try again.',
            variant: 'destructive',
          });
        }
        return;
      }

      // Handle duplicate order (idempotency)
      if (result.duplicate) {
        toast({
          title: 'Order Already Placed',
          description: 'This order was already submitted. Redirecting...',
        });
      }

      const orderId = result.orderId!;

      // Create or update guest customer record (for merchant visibility)
      // In Laravel mode, PlaceOrderAction handles customer creation server-side
      if (!isLaravelAuthEnabled() && (formData.email || formData.phone)) {
        try {
          const nameParts = formData.fullName.trim().split(' ');
          const guestFirstName = nameParts[0] || '';
          const guestLastName = nameParts.slice(1).join(' ') || '';
          
          // Try to find existing customer by email or phone
          let customerId: string | null = null;
          
          if (formData.email) {
            const { data: existingByEmail } = await supabase
              .from('customers')
              .select('id')
              .eq('store_id', store.id)
              .eq('email', formData.email.toLowerCase())
              .maybeSingle();
            
            if (existingByEmail) customerId = existingByEmail.id;
          }
          
          if (!customerId && formData.phone) {
            const { data: existingByPhone } = await supabase
              .from('customers')
              .select('id')
              .eq('store_id', store.id)
              .eq('phone', formData.phone)
              .maybeSingle();
            
            if (existingByPhone) customerId = existingByPhone.id;
          }
          
          if (customerId) {
            // Fetch current stats and update
            const { data: currentCustomer } = await supabase
              .from('customers')
              .select('total_orders, total_spent')
              .eq('id', customerId)
              .single();
            
            if (currentCustomer) {
              await supabase
                .from('customers')
                .update({
                  total_orders: (currentCustomer.total_orders || 0) + 1,
                  total_spent: (currentCustomer.total_spent || 0) + finalTotal,
                })
                .eq('id', customerId);
            }
          } else {
            // Create new guest customer
            const { data: newCustomer } = await supabase
              .from('customers')
              .insert({
                store_id: store.id,
                email: formData.email?.toLowerCase() || `guest_${Date.now()}@guest.local`,
                first_name: guestFirstName,
                last_name: guestLastName,
                phone: formData.phone,
                total_orders: 1,
                total_spent: finalTotal,
                tags: ['guest'],
              })
              .select('id')
              .single();
            
            customerId = newCustomer?.id || null;
          }
          
          // Link customer to order
          if (customerId) {
            await supabase
              .from('orders')
              .update({ customer_id: customerId })
              .eq('id', orderId);
          }
        } catch (customerError) {
          // Don't block checkout if customer creation fails
          console.warn('Guest customer creation skipped:', customerError);
        }
      }

      // Send WhatsApp notification to merchant if enabled
      const storeSettings = store.settings as any;
      if (shouldSendWhatsAppNotification(storeSettings)) {
        // Generate order number for WhatsApp (we don't have it from the function, so use orderId)
        const whatsappUrl = getMerchantWhatsAppUrl({
          orderNumber: orderId.slice(0, 8).toUpperCase(),
          customerName: formData.fullName,
          customerPhone: formData.phone,
          customerAddress: formData.address,
          region: formData.region,
          total: finalTotal,
          currency: 'USD',
          items: cartItems.map(item => ({
            name: item.name,
            quantity: item.quantity,
            price: item.price,
          })),
          paymentMethod: paymentMethod,
          notes: formData.notes,
        }, storeSettings);
        
        // Open WhatsApp in new tab to send notification
        if (whatsappUrl) {
          window.open(whatsappUrl, '_blank');
        }
      }

      // Send order confirmation email (if customer provided email)
      // In Laravel mode, the server sends the email automatically via PlaceOrderAction
      if (!isLaravelAuthEnabled() && formData.email) {
        try {
          await supabase.functions.invoke('send-order-email', {
            body: { orderId, type: 'confirmation' },
          });
        } catch (emailError) {
          console.warn('Failed to send confirmation email:', emailError);
        }
      }

      // Mark abandoned cart as recovered
      await markAsRecovered(orderId);

      // Clear cart BEFORE navigation to ensure it's cleared
      clearCart();
      
      // Navigate to confirmation (processingOrder stays true, overlay remains until unmount)
      navigate(`/store/${storeSlug}/order-confirmation/${orderId}`);
    } catch (error) {
      console.error('Checkout error:', error);
      setProcessingOrder(false); // Reset on error
      toast({
        title: 'Error',
        description: 'Failed to place order. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const isFormValid = formData.fullName && formData.phone && formData.region && formData.address;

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

  if (cartItems.length === 0) {
    return (
      <ThemeProvider>
        <div id="storefront-root" className="min-h-screen bg-background flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="h-10 w-10 text-muted-foreground" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Your cart is empty</h1>
            <p className="text-muted-foreground mb-6">Add some products to checkout</p>
            <Button asChild size="lg">
              <Link to={`/store/${storeSlug}/products`}>
                Browse Products
                <ChevronRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </motion.div>
        </div>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <div id="storefront-root" className="min-h-screen bg-background">
        {/* Full-screen loading overlay when processing order */}
        <AnimatePresence>
          {processingOrder && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-card rounded-2xl p-8 shadow-2xl border flex flex-col items-center max-w-sm mx-4"
              >
                <div className="relative mb-6">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                  <motion.div
                    className="absolute inset-0 rounded-full border-2 border-primary/30"
                    animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                </div>
                <h3 className="text-lg font-semibold mb-2">Processing Your Order</h3>
                <p className="text-sm text-muted-foreground text-center">
                  Please wait while we securely process your order...
                </p>
                <div className="flex items-center gap-2 mt-4 text-xs text-muted-foreground">
                  <Lock className="h-3 w-3" />
                  <span>Secure checkout</span>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Simple Header */}
        <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <Link 
                to={`/store/${storeSlug}/cart`}
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Back to Cart</span>
              </Link>
              <Link to={`/store/${storeSlug}`} className="text-xl font-bold">
                {store.name}
              </Link>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Lock className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Secure</span>
              </div>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-6 lg:py-10">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-8"
            >
              <h1 className="text-2xl lg:text-3xl font-bold mb-2">Checkout</h1>
              <p className="text-muted-foreground text-sm">Complete your order</p>
            </motion.div>

            <form onSubmit={handleSubmit}>
              <div className="grid lg:grid-cols-5 gap-8">
                {/* Form Section */}
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className="lg:col-span-3 space-y-6"
                >
                  {/* Contact & Delivery - Single Card */}
                  <div className="bg-card border rounded-xl p-5 lg:p-6 space-y-5">
                    <div className="flex items-center gap-2 pb-2 border-b">
                      <User className="h-5 w-5 text-primary" />
                      <h2 className="font-semibold">Delivery Information</h2>
                    </div>

                    {/* Full Name */}
                    <div className="space-y-2">
                      <Label htmlFor="fullName" className="text-sm font-medium">
                        Full Name <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="fullName"
                        placeholder="Enter your full name"
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        className="h-12"
                        required
                      />
                    </div>

                    {/* Phone */}
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-sm font-medium">
                        Phone Number <span className="text-destructive">*</span>
                      </Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="phone"
                          type="tel"
                          placeholder="+961 XX XXX XXX"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="h-12 pl-10"
                          required
                        />
                      </div>
                    </div>

                    {/* Email - Optional */}
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-sm font-medium">
                        Email <span className="text-muted-foreground text-xs">(optional)</span>
                      </Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="email"
                          type="email"
                          placeholder="your@email.com"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="h-12 pl-10"
                        />
                      </div>
                    </div>

                    <Separator />

                    {/* Region */}
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">
                        Region <span className="text-destructive">*</span>
                      </Label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {LEBANON_REGIONS.map((region) => (
                          <button
                            key={region}
                            type="button"
                            onClick={() => setFormData({ ...formData, region })}
                            className={`px-3 py-2.5 text-sm rounded-lg border transition-all ${
                              formData.region === region
                                ? 'border-primary bg-primary/10 text-primary font-medium'
                                : 'border-border hover:border-primary/50 hover:bg-muted/50'
                            }`}
                          >
                            {region}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Address */}
                    <div className="space-y-2">
                      <Label htmlFor="address" className="text-sm font-medium">
                        Detailed Address <span className="text-destructive">*</span>
                      </Label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <textarea
                          id="address"
                          placeholder="Street, Building, Floor, Near..."
                          value={formData.address}
                          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                          className="w-full min-h-[80px] px-4 py-3 pl-10 border rounded-lg bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                          required
                        />
                      </div>
                    </div>

                    {/* Notes - Optional */}
                    <div className="space-y-2">
                      <Label htmlFor="notes" className="text-sm font-medium">
                        Order Notes <span className="text-muted-foreground text-xs">(optional)</span>
                      </Label>
                      <textarea
                        id="notes"
                        placeholder="Special instructions for delivery..."
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        className="w-full min-h-[60px] px-4 py-3 border rounded-lg bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      />
                    </div>
                  </div>

                  {/* Payment Method */}
                  <div className="bg-card border rounded-xl p-5 lg:p-6 space-y-4">
                    <div className="flex items-center gap-2 pb-2 border-b">
                      <CreditCard className="h-5 w-5 text-primary" />
                      <h2 className="font-semibold">Payment Method</h2>
                    </div>

                    <RadioGroup 
                      value={paymentMethod} 
                      onValueChange={setPaymentMethod}
                      className="space-y-3"
                    >
                      <label 
                        className={`flex items-center gap-4 p-4 rounded-lg border cursor-pointer transition-all ${
                          paymentMethod === 'cod' 
                            ? 'border-primary bg-primary/5' 
                            : 'border-input hover:border-primary/50'
                        }`}
                      >
                        <RadioGroupItem value="cod" id="cod" />
                        <Banknote className="h-5 w-5 text-primary" />
                        <div className="flex-1">
                          <p className="font-medium text-sm">Cash on Delivery</p>
                          <p className="text-xs text-muted-foreground">Pay when you receive</p>
                        </div>
                        <CheckCircle2 className={`h-5 w-5 transition-opacity ${paymentMethod === 'cod' ? 'text-primary opacity-100' : 'opacity-0'}`} />
                      </label>

                      <label 
                        className={`flex items-center gap-4 p-4 rounded-lg border cursor-pointer transition-all ${
                          paymentMethod === 'whish' 
                            ? 'border-primary bg-primary/5' 
                            : 'border-input hover:border-primary/50'
                        }`}
                      >
                        <RadioGroupItem value="whish" id="whish" />
                        <CreditCard className="h-5 w-5 text-primary" />
                        <div className="flex-1">
                          <p className="font-medium text-sm">Whish Money</p>
                          <p className="text-xs text-muted-foreground">Mobile payment</p>
                        </div>
                        <CheckCircle2 className={`h-5 w-5 transition-opacity ${paymentMethod === 'whish' ? 'text-primary opacity-100' : 'opacity-0'}`} />
                      </label>
                    </RadioGroup>
                  </div>
                </motion.div>

                {/* Order Summary */}
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  className="lg:col-span-2"
                >
                  <div className="bg-card border border-border rounded-xl p-5 lg:p-6 sticky top-24">
                    <div className="flex items-center gap-2 pb-4 border-b border-border mb-4">
                      <Package className="h-5 w-5 text-primary" />
                      <h2 className="font-semibold text-foreground">Order Summary</h2>
                    </div>

                    {/* Cart Items - Improved Layout */}
                    <div className="space-y-3 max-h-[200px] overflow-y-auto mb-4 overflow-x-visible">
                      {cartItems.map((item) => (
                        <div key={item.id} className="flex gap-3 items-start pl-1 pt-1">
                          <div className="relative flex-shrink-0">
                            <div className="w-14 h-14 rounded-lg overflow-hidden bg-accent">
                              <img
                                src={item.image || '/placeholder.svg'}
                                alt={item.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-semibold">
                              {item.quantity}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm text-foreground line-clamp-2 leading-snug">{item.name}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {currencySymbol}{item.price.toFixed(2)} × {item.quantity}
                            </p>
                          </div>
                          <p className="font-semibold text-sm text-foreground flex-shrink-0">
                            {currencySymbol}{(item.price * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      ))}
                    </div>

                    <Separator className="my-4" />

                    {/* Coupon Code Section */}
                    <div className="mb-4">
                      {appliedCoupon ? (
                        <div className="flex items-center justify-between p-3 bg-primary/10 border border-primary/20 rounded-lg">
                          <div className="flex items-center gap-2">
                            <Tag className="h-4 w-4 text-primary" />
                            <span className="text-sm font-medium text-primary">{appliedCoupon.code}</span>
                            <span className="text-xs text-primary/80">
                              ({appliedCoupon.discountType === 'percentage' 
                                ? `${appliedCoupon.discountValue}% off` 
                                : `${currencySymbol}${appliedCoupon.discountValue} off`})
                            </span>
                          </div>
                          <button 
                            onClick={removeCoupon}
                            className="text-primary hover:text-primary/80 p-1"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex gap-2">
                            <div className="relative flex-1">
                              <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                              <Input
                                placeholder="Coupon code"
                                value={couponCode}
                                onChange={(e) => {
                                  setCouponCode(e.target.value.toUpperCase());
                                  setCouponError('');
                                }}
                                className="h-10 pl-9 uppercase"
                                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), applyCoupon())}
                              />
                            </div>
                            <Button 
                              type="button"
                              variant="outline" 
                              onClick={applyCoupon}
                              disabled={couponLoading || !couponCode.trim()}
                              className="h-10 px-4"
                            >
                              {couponLoading ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                'Apply'
                              )}
                            </Button>
                          </div>
                          {couponError && (
                            <p className="text-xs text-destructive flex items-center gap-1">
                              <AlertCircle className="h-3 w-3" />
                              {couponError}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <Separator className="my-4" />

                    {/* Totals */}
                    <div className="space-y-2.5 text-sm">
                      <div className="flex justify-between text-foreground">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span>{currencySymbol}{cartTotal.toFixed(2)}</span>
                      </div>
                      {discountAmount > 0 && (
                        <div className="flex justify-between text-primary">
                          <span className="flex items-center gap-1">
                            <Check className="h-3.5 w-3.5" />
                            Discount
                          </span>
                          <span>-{currencySymbol}{discountAmount.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-foreground">
                        <span className="text-muted-foreground flex items-center gap-1.5">
                          <Truck className="h-3.5 w-3.5" />
                          Shipping
                        </span>
                        <span>{shippingCost === 0 ? <span className="text-primary font-medium">Free</span> : `${currencySymbol}${shippingCost.toFixed(2)}`}</span>
                      </div>
                    </div>

                    <Separator className="my-4" />

                    <div className="flex justify-between items-center mb-5">
                      <span className="font-semibold text-foreground">Total</span>
                      <span className="font-bold text-xl text-foreground">{currencySymbol}{total.toFixed(2)}</span>
                    </div>

                    {/* Submit Button */}
                    <Button
                      type="submit"
                      size="lg"
                      className="w-full h-12 text-base font-semibold"
                      disabled={submitting || !isFormValid}
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          Place Order
                          <ChevronRight className="ml-2 h-4 w-4" />
                        </>
                      )}
                    </Button>

                    {/* Trust Badges */}
                    <div className="mt-4 pt-4 border-t">
                      <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          <span>Secure</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Truck className="h-3.5 w-3.5" />
                          <span>Fast Delivery</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Package className="h-3.5 w-3.5" />
                          <span>Quality</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </form>
          </div>
        </main>
      </div>
    </ThemeProvider>
  );
}

export default function Checkout() {
  const { storeSlug } = useParams();
  return (
    <CartProvider storeSlug={storeSlug}>
      <CheckoutContent />
    </CartProvider>
  );
}
