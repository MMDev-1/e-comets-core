import { useState, useEffect } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { 
  ArrowLeft, ArrowRight, Check, Loader2, 
  Package, Truck, CreditCard, MapPin, User, Banknote 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface CheckoutDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  storeId: string;
  storeSlug: string;
  onSuccess?: (orderId: string) => void;
}

interface ShippingMethod {
  id: string;
  name: string;
  description: string | null;
  price: number;
  estimated_days_min: number | null;
  estimated_days_max: number | null;
}

interface PaymentMethod {
  id: string;
  type: string;
  name: string;
  instructions: string | null;
}

type Step = 'shipping' | 'payment' | 'review';

export function CheckoutDrawer({ open, onOpenChange, storeId, storeSlug, onSuccess }: CheckoutDrawerProps) {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [step, setStep] = useState<Step>('shipping');
  const [loading, setLoading] = useState(false);
  const [shippingMethods, setShippingMethods] = useState<ShippingMethod[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedShippingId, setSelectedShippingId] = useState<string>('');
  const [selectedPaymentId, setSelectedPaymentId] = useState<string>('');
  
  const [form, setForm] = useState({
    email: '',
    firstName: '',
    lastName: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'United States',
  });

  useEffect(() => {
    if (open && storeId) {
      fetchMethods();
      if (user?.email) {
        setForm(prev => ({ ...prev, email: user.email || '' }));
      }
    }
  }, [open, storeId, user]);

  async function fetchMethods() {
    const [shippingRes, paymentRes] = await Promise.all([
      supabase.from('shipping_methods').select('*').eq('store_id', storeId).eq('is_active', true).order('sort_order'),
      supabase.from('payment_methods').select('*').eq('store_id', storeId).eq('is_active', true).order('sort_order'),
    ]);
    
    if (shippingRes.data?.length) {
      setShippingMethods(shippingRes.data);
      setSelectedShippingId(shippingRes.data[0].id);
    }
    if (paymentRes.data?.length) {
      setPaymentMethods(paymentRes.data);
      setSelectedPaymentId(paymentRes.data[0].id);
    }
  }

  const selectedShipping = shippingMethods.find(s => s.id === selectedShippingId);
  const shippingCost = selectedShipping?.price || 0;
  const orderTotal = cartTotal + shippingCost;
  const selectedPayment = paymentMethods.find(p => p.id === selectedPaymentId);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const validateShipping = () => {
    if (!form.email || !form.firstName || !form.lastName || !form.address || !form.city || !form.zipCode) {
      toast({ variant: 'destructive', title: 'Please fill all required fields' });
      return false;
    }
    return true;
  };

  const nextStep = () => {
    if (step === 'shipping') {
      if (validateShipping()) setStep('payment');
    } else if (step === 'payment') {
      setStep('review');
    }
  };

  const prevStep = () => {
    if (step === 'payment') setStep('shipping');
    else if (step === 'review') setStep('payment');
  };

  async function handleSubmit() {
    setLoading(true);
    try {
      let customerId = null;
      
      // Find or create customer
      const { data: existingCustomer } = await supabase
        .from('customers')
        .select('id')
        .eq('store_id', storeId)
        .eq('email', form.email)
        .maybeSingle();
      
      if (existingCustomer) {
        customerId = existingCustomer.id;
      } else {
        const { data: newCustomer, error } = await supabase
          .from('customers')
          .insert({
            store_id: storeId,
            email: form.email,
            first_name: form.firstName,
            last_name: form.lastName,
            phone: form.phone || null,
            user_id: user?.id || null
          })
          .select('id')
          .single();
        if (error) throw error;
        customerId = newCustomer.id;
      }

      const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}`;
      const shippingAddress = {
        first_name: form.firstName,
        last_name: form.lastName,
        address_line1: form.address,
        city: form.city,
        state: form.state,
        postal_code: form.zipCode,
        country: form.country
      };

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          store_id: storeId,
          customer_id: customerId,
          order_number: orderNumber,
          status: 'pending',
          subtotal: cartTotal,
          shipping_amount: shippingCost,
          total: orderTotal,
          shipping_address: shippingAddress,
          billing_address: shippingAddress,
          shipping_method_id: selectedShippingId || null,
          payment_method: selectedPayment?.type || null,
        })
        .select('id')
        .single();
      
      if (orderError) throw orderError;

      const orderItems = cartItems.map((item) => ({
        order_id: order.id,
        product_id: item.id,
        name: item.name,
        quantity: item.quantity,
        unit_price: item.price,
        total: item.price * item.quantity
      }));
      await supabase.from('order_items').insert(orderItems);

      // Update inventory
      for (const item of cartItems) {
        const { data: product } = await supabase
          .from('products')
          .select('quantity, track_quantity')
          .eq('id', item.id)
          .single();
        
        if (product?.track_quantity) {
          await supabase
            .from('products')
            .update({ quantity: Math.max(0, product.quantity - item.quantity) })
            .eq('id', item.id);
        }
      }

      // Send confirmation email
      try {
        await supabase.functions.invoke('send-order-email', { 
          body: { orderId: order.id, type: 'confirmation' } 
        });
      } catch {}

      clearCart();
      onOpenChange(false);
      onSuccess?.(order.id);
      
      toast({ title: 'Order placed successfully!' });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Order failed', description: error.message });
    }
    setLoading(false);
  }

  const steps = [
    { id: 'shipping', label: 'Shipping', icon: Truck },
    { id: 'payment', label: 'Payment', icon: CreditCard },
    { id: 'review', label: 'Review', icon: Check },
  ];

  const currentStepIndex = steps.findIndex(s => s.id === step);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent 
        side="right" 
        className="w-full sm:max-w-lg p-0 flex flex-col bg-background"
      >
        {/* Header with Steps */}
        <SheetHeader className="px-6 py-4 border-b">
          <SheetTitle className="text-lg font-semibold">Checkout</SheetTitle>
          <div className="flex items-center justify-between mt-4">
            {steps.map((s, idx) => (
              <div key={s.id} className="flex items-center">
                <div className={`flex items-center gap-2 ${
                  idx <= currentStepIndex ? 'text-primary' : 'text-muted-foreground'
                }`}>
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-medium border-2 ${
                    idx < currentStepIndex 
                      ? 'bg-primary border-primary text-primary-foreground' 
                      : idx === currentStepIndex 
                        ? 'border-primary text-primary' 
                        : 'border-muted-foreground/30'
                  }`}>
                    {idx < currentStepIndex ? <Check className="h-4 w-4" /> : idx + 1}
                  </div>
                  <span className="text-xs font-medium hidden sm:inline">{s.label}</span>
                </div>
                {idx < steps.length - 1 && (
                  <div className={`w-8 sm:w-16 h-0.5 mx-2 ${
                    idx < currentStepIndex ? 'bg-primary' : 'bg-muted'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </SheetHeader>

        <ScrollArea className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="p-6"
            >
              {/* Step 1: Shipping */}
              {step === 'shipping' && (
                <div className="space-y-4">
                  <h3 className="font-medium flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Shipping Information
                  </h3>
                  
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="email">Email *</Label>
                      <Input 
                        id="email" 
                        name="email" 
                        type="email" 
                        value={form.email} 
                        onChange={handleChange}
                        placeholder="you@example.com"
                        className="mt-1"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="firstName">First Name *</Label>
                        <Input 
                          id="firstName" 
                          name="firstName" 
                          value={form.firstName} 
                          onChange={handleChange}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="lastName">Last Name *</Label>
                        <Input 
                          id="lastName" 
                          name="lastName" 
                          value={form.lastName} 
                          onChange={handleChange}
                          className="mt-1"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="phone">Phone</Label>
                      <Input 
                        id="phone" 
                        name="phone" 
                        value={form.phone} 
                        onChange={handleChange}
                        className="mt-1"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="address">Address *</Label>
                      <Input 
                        id="address" 
                        name="address" 
                        value={form.address} 
                        onChange={handleChange}
                        className="mt-1"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="city">City *</Label>
                        <Input 
                          id="city" 
                          name="city" 
                          value={form.city} 
                          onChange={handleChange}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="state">State</Label>
                        <Input 
                          id="state" 
                          name="state" 
                          value={form.state} 
                          onChange={handleChange}
                          className="mt-1"
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="zipCode">ZIP Code *</Label>
                        <Input 
                          id="zipCode" 
                          name="zipCode" 
                          value={form.zipCode} 
                          onChange={handleChange}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="country">Country</Label>
                        <Input 
                          id="country" 
                          name="country" 
                          value={form.country} 
                          onChange={handleChange}
                          className="mt-1"
                        />
                      </div>
                    </div>
                  </div>

                  {shippingMethods.length > 0 && (
                    <>
                      <Separator className="my-4" />
                      <h3 className="font-medium flex items-center gap-2">
                        <Truck className="h-4 w-4" />
                        Shipping Method
                      </h3>
                      <RadioGroup value={selectedShippingId} onValueChange={setSelectedShippingId}>
                        {shippingMethods.map((method) => (
                          <div 
                            key={method.id}
                            className={`flex items-center justify-between p-3 border rounded-lg cursor-pointer transition-colors ${
                              selectedShippingId === method.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                            }`}
                            onClick={() => setSelectedShippingId(method.id)}
                          >
                            <div className="flex items-center gap-3">
                              <RadioGroupItem value={method.id} id={method.id} />
                              <div>
                                <Label htmlFor={method.id} className="font-medium cursor-pointer">
                                  {method.name}
                                </Label>
                                {method.description && (
                                  <p className="text-xs text-muted-foreground">{method.description}</p>
                                )}
                              </div>
                            </div>
                            <span className="font-medium">${method.price.toFixed(2)}</span>
                          </div>
                        ))}
                      </RadioGroup>
                    </>
                  )}
                </div>
              )}

              {/* Step 2: Payment */}
              {step === 'payment' && (
                <div className="space-y-4">
                  <h3 className="font-medium flex items-center gap-2">
                    <CreditCard className="h-4 w-4" />
                    Payment Method
                  </h3>
                  
                  {paymentMethods.length > 0 ? (
                    <RadioGroup value={selectedPaymentId} onValueChange={setSelectedPaymentId}>
                      {paymentMethods.map((method) => (
                        <div 
                          key={method.id}
                          className={`flex items-start gap-3 p-4 border rounded-lg cursor-pointer transition-colors ${
                            selectedPaymentId === method.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                          }`}
                          onClick={() => setSelectedPaymentId(method.id)}
                        >
                          <RadioGroupItem value={method.id} id={method.id} className="mt-0.5" />
                          <div className="flex-1">
                            <Label htmlFor={method.id} className="font-medium cursor-pointer flex items-center gap-2">
                              {method.type === 'cod' && <Banknote className="h-4 w-4" />}
                              {method.name}
                            </Label>
                            {method.instructions && (
                              <p className="text-sm text-muted-foreground mt-1">{method.instructions}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </RadioGroup>
                  ) : (
                    <p className="text-muted-foreground">Cash on Delivery</p>
                  )}
                </div>
              )}

              {/* Step 3: Review */}
              {step === 'review' && (
                <div className="space-y-4">
                  <h3 className="font-medium">Order Summary</h3>
                  
                  {/* Shipping Address */}
                  <div className="p-4 bg-muted/30 rounded-lg space-y-1">
                    <p className="text-sm font-medium">Ship to:</p>
                    <p className="text-sm">{form.firstName} {form.lastName}</p>
                    <p className="text-sm text-muted-foreground">{form.address}</p>
                    <p className="text-sm text-muted-foreground">{form.city}, {form.state} {form.zipCode}</p>
                    <p className="text-sm text-muted-foreground">{form.email}</p>
                  </div>

                  {/* Cart Items */}
                  <div className="space-y-3">
                    {cartItems.map((item) => (
                      <div key={item.id} className="flex items-center gap-3">
                        <div className="h-12 w-12 bg-muted rounded flex items-center justify-center flex-shrink-0">
                          {item.image ? (
                            <img src={item.image} alt={item.name} className="h-full w-full object-cover rounded" />
                          ) : (
                            <Package className="h-5 w-5 text-muted-foreground" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{item.name}</p>
                          <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                        </div>
                        <p className="text-sm font-medium">${(item.price * item.quantity).toFixed(2)}</p>
                      </div>
                    ))}
                  </div>

                  <Separator />

                  {/* Totals */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>${cartTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Shipping ({selectedShipping?.name})</span>
                      <span>${shippingCost.toFixed(2)}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-semibold">
                      <span>Total</span>
                      <span>${orderTotal.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </ScrollArea>

        {/* Footer */}
        <div className="border-t p-4 space-y-3">
          <div className="flex gap-3">
            {step !== 'shipping' && (
              <Button variant="outline" onClick={prevStep} className="flex-1">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            )}
            {step !== 'review' ? (
              <Button onClick={nextStep} className="flex-1">
                Continue
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button onClick={handleSubmit} disabled={loading} className="flex-1">
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Check className="h-4 w-4 mr-2" />
                )}
                Place Order
              </Button>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
