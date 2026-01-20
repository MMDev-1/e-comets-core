// Enhanced Checkout Page with Express Checkout, Order Summary, Payment Options
import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { ThemeProvider, applyTheme, getThemeOrDefault, ThemeId } from '@/themes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { CartProvider, useCart } from '@/hooks/useCart';
import { useToast } from '@/hooks/use-toast';
import { 
  Loader2, Lock, ArrowLeft, CreditCard, Truck, ShieldCheck, 
  CheckCircle2, Gift, Tag, ChevronDown, Package, MapPin, User
} from 'lucide-react';

interface CheckoutState {
  shippingMethod?: string;
  promoCode?: string;
  discountAmount?: number;
  shippingCost?: number;
}

function CheckoutContent() {
  const { storeSlug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const checkoutState = location.state as CheckoutState || {};
  
  const [store, setStore] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState<'contact' | 'shipping' | 'payment'>('contact');
  const { cartItems, cartTotal, clearCart } = useCart();
  const themeId = ((store?.settings as any)?.themeId as ThemeId) || 'fashion';
  const [formData, setFormData] = useState({
    email: '',
    firstName: '',
    lastName: '',
    phone: '',
    address: '',
    apartment: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
    saveInfo: false,
    giftMessage: '',
    isGift: false,
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [billingAddressSame, setBillingAddressSame] = useState(true);

  const shippingCost = checkoutState.shippingCost || 0;
  const discountAmount = checkoutState.discountAmount || 0;
  const total = cartTotal - discountAmount + shippingCost;

  useEffect(() => {
    if (storeSlug) loadStore();
  }, [storeSlug]);

  useEffect(() => {
    if (store) {
      applyTheme(getThemeOrDefault(themeId));
    }
  }, [store, themeId]);

  async function loadStore() {
    const { data: storeData } = await supabase
      .from('stores')
      .select('id, name, slug, logo_url, settings')
      .eq('slug', storeSlug)
      .single();

    if (storeData) setStore(storeData);
    setLoading(false);
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    setSubmitting(true);

    try {
      const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}`;

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          store_id: store.id,
          order_number: orderNumber,
          status: 'pending',
          subtotal: cartTotal,
          total: total,
          shipping_amount: shippingCost,
          discount_amount: discountAmount,
          tax_amount: 0,
          payment_method: paymentMethod,
          notes: formData.isGift ? `Gift Message: ${formData.giftMessage}` : null,
          shipping_address: {
            first_name: formData.firstName,
            last_name: formData.lastName,
            email: formData.email,
            phone: formData.phone,
            address_line1: formData.address,
            address_line2: formData.apartment || undefined,
            city: formData.city,
            state: formData.state,
            postal_code: formData.postalCode,
            country: formData.country,
          },
        })
        .select()
        .single();

      if (orderError) throw orderError;

      const orderItems = cartItems.map(item => ({
        order_id: order.id,
        product_id: item.id,
        name: item.name,
        quantity: item.quantity,
        unit_price: item.price,
        total: item.price * item.quantity,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;

      clearCart();
      navigate(`/store/${storeSlug}/order-confirmation/${order.id}`);
    } catch (error) {
      console.error('Checkout error:', error);
      toast({
        title: 'Error',
        description: 'Failed to place order. Please try again.',
        variant: 'destructive',
      });
    }

    setSubmitting(false);
  };

  const isStepComplete = (checkStep: string) => {
    if (checkStep === 'contact') {
      return formData.email && formData.phone;
    }
    if (checkStep === 'shipping') {
      return formData.firstName && formData.lastName && formData.address && 
             formData.city && formData.postalCode && formData.country;
    }
    return false;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!store) {
    return <div className="min-h-screen flex items-center justify-center">Store not found</div>;
  }

  if (cartItems.length === 0) {
    return (
      <ThemeProvider>
        <div id="storefront-root" className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-4">Your cart is empty</h1>
            <Button asChild>
              <Link to={`/store/${storeSlug}/products`}>Continue Shopping</Link>
            </Button>
          </div>
        </div>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <div id="storefront-root" className="min-h-screen bg-muted/30">
        {/* Header */}
        <header className="bg-background border-b sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <Link to={`/store/${storeSlug}`} className="text-xl font-bold">{store.name}</Link>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Lock className="h-4 w-4" />
              <span>Secure Checkout</span>
              <ShieldCheck className="h-4 w-4 ml-2" />
            </div>
          </div>
          
          {/* Progress Steps */}
          <div className="container mx-auto px-4 pb-4">
            <div className="flex items-center justify-center gap-2 text-sm">
              <button 
                onClick={() => setStep('contact')}
                className={`flex items-center gap-1 ${step === 'contact' ? 'text-primary font-medium' : isStepComplete('contact') ? 'text-green-600' : 'text-muted-foreground'}`}
              >
                {isStepComplete('contact') ? <CheckCircle2 className="h-4 w-4" /> : <User className="h-4 w-4" />}
                Contact
              </button>
              <ChevronDown className="h-4 w-4 text-muted-foreground rotate-[-90deg]" />
              <button 
                onClick={() => isStepComplete('contact') && setStep('shipping')}
                className={`flex items-center gap-1 ${step === 'shipping' ? 'text-primary font-medium' : isStepComplete('shipping') ? 'text-green-600' : 'text-muted-foreground'}`}
              >
                {isStepComplete('shipping') ? <CheckCircle2 className="h-4 w-4" /> : <MapPin className="h-4 w-4" />}
                Shipping
              </button>
              <ChevronDown className="h-4 w-4 text-muted-foreground rotate-[-90deg]" />
              <button 
                onClick={() => isStepComplete('shipping') && setStep('payment')}
                className={`flex items-center gap-1 ${step === 'payment' ? 'text-primary font-medium' : 'text-muted-foreground'}`}
              >
                <CreditCard className="h-4 w-4" />
                Payment
              </button>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          <Link 
            to={`/store/${storeSlug}/cart`}
            className="flex items-center gap-2 text-sm text-muted-foreground mb-6 hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Cart
          </Link>

          <form onSubmit={handleSubmit}>
            <div className="grid lg:grid-cols-5 gap-8">
              {/* Checkout Form */}
              <div className="lg:col-span-3 space-y-6">
                {/* Express Checkout */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">Express Checkout</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-3">
                      <Button type="button" variant="outline" className="h-12 bg-[#000] text-white hover:bg-[#333]" disabled>
                        <span className="sr-only">Apple Pay</span>
                        Apple Pay
                      </Button>
                      <Button type="button" variant="outline" className="h-12 bg-[#5469d4] text-white hover:bg-[#4457b5]" disabled>
                        <span className="sr-only">Google Pay</span>
                        Google Pay
                      </Button>
                      <Button type="button" variant="outline" className="h-12 bg-[#ffc439] text-[#003087] hover:bg-[#f0b830]" disabled>
                        <span className="sr-only">PayPal</span>
                        PayPal
                      </Button>
                    </div>
                    <p className="text-xs text-center text-muted-foreground mt-2">Coming soon</p>
                  </CardContent>
                </Card>

                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <Separator className="flex-1" />
                  <span>OR</span>
                  <Separator className="flex-1" />
                </div>

                {/* Contact Information */}
                <Accordion type="single" value={step} onValueChange={(v) => setStep(v as any)}>
                  <AccordionItem value="contact" className="border rounded-lg overflow-hidden bg-background">
                    <AccordionTrigger className="px-4 hover:no-underline">
                      <div className="flex items-center gap-3">
                        {isStepComplete('contact') ? (
                          <CheckCircle2 className="h-5 w-5 text-green-600" />
                        ) : (
                          <User className="h-5 w-5" />
                        )}
                        <div className="text-left">
                          <p className="font-medium">Contact Information</p>
                          {isStepComplete('contact') && (
                            <p className="text-sm text-muted-foreground font-normal">{formData.email}</p>
                          )}
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pb-4">
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="email">Email</Label>
                          <Input
                            id="email"
                            type="email"
                            required
                            placeholder="your@email.com"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label htmlFor="phone">Phone</Label>
                          <Input
                            id="phone"
                            type="tel"
                            required
                            placeholder="+1 (555) 123-4567"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          />
                        </div>
                        <Button 
                          type="button" 
                          onClick={() => setStep('shipping')}
                          disabled={!formData.email || !formData.phone}
                        >
                          Continue to Shipping
                        </Button>
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  {/* Shipping Address */}
                  <AccordionItem value="shipping" className="border rounded-lg overflow-hidden bg-background mt-4">
                    <AccordionTrigger className="px-4 hover:no-underline" disabled={!isStepComplete('contact')}>
                      <div className="flex items-center gap-3">
                        {isStepComplete('shipping') ? (
                          <CheckCircle2 className="h-5 w-5 text-green-600" />
                        ) : (
                          <MapPin className="h-5 w-5" />
                        )}
                        <div className="text-left">
                          <p className="font-medium">Shipping Address</p>
                          {isStepComplete('shipping') && (
                            <p className="text-sm text-muted-foreground font-normal">
                              {formData.address}, {formData.city}
                            </p>
                          )}
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pb-4">
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="firstName">First Name</Label>
                            <Input
                              id="firstName"
                              required
                              value={formData.firstName}
                              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                            />
                          </div>
                          <div>
                            <Label htmlFor="lastName">Last Name</Label>
                            <Input
                              id="lastName"
                              required
                              value={formData.lastName}
                              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                            />
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="address">Address</Label>
                          <Input
                            id="address"
                            required
                            placeholder="123 Main St"
                            value={formData.address}
                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                          />
                        </div>
                        <div>
                          <Label htmlFor="apartment">Apartment, suite, etc. (optional)</Label>
                          <Input
                            id="apartment"
                            placeholder="Apt 4B"
                            value={formData.apartment}
                            onChange={(e) => setFormData({ ...formData, apartment: e.target.value })}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="city">City</Label>
                            <Input
                              id="city"
                              required
                              value={formData.city}
                              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                            />
                          </div>
                          <div>
                            <Label htmlFor="postalCode">Postal Code</Label>
                            <Input
                              id="postalCode"
                              required
                              value={formData.postalCode}
                              onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="state">State / Province</Label>
                            <Input
                              id="state"
                              value={formData.state}
                              onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                            />
                          </div>
                          <div>
                            <Label htmlFor="country">Country</Label>
                            <Input
                              id="country"
                              required
                              value={formData.country}
                              onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                            />
                          </div>
                        </div>

                        {/* Gift Option */}
                        <div className="flex items-start gap-3 pt-2">
                          <Checkbox
                            id="isGift"
                            checked={formData.isGift}
                            onCheckedChange={(checked) => setFormData({ ...formData, isGift: !!checked })}
                          />
                          <div>
                            <Label htmlFor="isGift" className="flex items-center gap-2 cursor-pointer">
                              <Gift className="h-4 w-4" />
                              This is a gift
                            </Label>
                            {formData.isGift && (
                              <Input
                                className="mt-2"
                                placeholder="Add a gift message (optional)"
                                value={formData.giftMessage}
                                onChange={(e) => setFormData({ ...formData, giftMessage: e.target.value })}
                              />
                            )}
                          </div>
                        </div>

                        <Button 
                          type="button" 
                          onClick={() => setStep('payment')}
                          disabled={!isStepComplete('shipping')}
                        >
                          Continue to Payment
                        </Button>
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  {/* Payment */}
                  <AccordionItem value="payment" className="border rounded-lg overflow-hidden bg-background mt-4">
                    <AccordionTrigger className="px-4 hover:no-underline" disabled={!isStepComplete('shipping')}>
                      <div className="flex items-center gap-3">
                        <CreditCard className="h-5 w-5" />
                        <p className="font-medium">Payment</p>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pb-4">
                      <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-3">
                        <div className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer ${paymentMethod === 'cod' ? 'border-primary bg-accent/30' : ''}`}>
                          <div className="flex items-center gap-3">
                            <RadioGroupItem value="cod" id="cod" />
                            <div>
                              <Label htmlFor="cod" className="font-medium cursor-pointer">Cash on Delivery</Label>
                              <p className="text-sm text-muted-foreground">Pay when you receive your order</p>
                            </div>
                          </div>
                          <Truck className="h-5 w-5 text-muted-foreground" />
                        </div>
                        
                        <div className="flex items-center justify-between p-4 border rounded-lg opacity-50">
                          <div className="flex items-center gap-3">
                            <RadioGroupItem value="card" id="card" disabled />
                            <div>
                              <Label htmlFor="card" className="font-medium">Credit / Debit Card</Label>
                              <p className="text-sm text-muted-foreground">Coming soon</p>
                            </div>
                          </div>
                          <CreditCard className="h-5 w-5 text-muted-foreground" />
                        </div>
                      </RadioGroup>

                      <div className="flex items-start gap-3 pt-4 mt-4 border-t">
                        <Checkbox
                          id="billingAddressSame"
                          checked={billingAddressSame}
                          onCheckedChange={(checked) => setBillingAddressSame(!!checked)}
                        />
                        <Label htmlFor="billingAddressSame" className="text-sm cursor-pointer">
                          Billing address is the same as shipping address
                        </Label>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-2">
                <Card className="sticky top-32">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center justify-between">
                      Order Summary
                      <span className="text-sm font-normal text-muted-foreground">
                        {cartItems.length} items
                      </span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Items */}
                    <div className="max-h-64 overflow-y-auto space-y-3">
                      {cartItems.map((item) => (
                        <div key={item.id} className="flex gap-3">
                          <div className="relative w-16 h-20 bg-muted overflow-hidden flex-shrink-0 rounded">
                            <img
                              src={item.image || '/placeholder.svg'}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                            <span className="absolute -top-1 -right-1 w-5 h-5 bg-muted-foreground text-background text-xs rounded-full flex items-center justify-center">
                              {item.quantity}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium line-clamp-2">{item.name}</p>
                          </div>
                          <p className="text-sm font-medium">${(item.price * item.quantity).toFixed(2)}</p>
                        </div>
                      ))}
                    </div>

                    <Separator />

                    {/* Promo Code Display */}
                    {checkoutState.promoCode && (
                      <div className="flex items-center gap-2 text-sm text-green-600">
                        <Tag className="h-4 w-4" />
                        <span>Promo: {checkoutState.promoCode}</span>
                      </div>
                    )}

                    {/* Totals */}
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span>${cartTotal.toFixed(2)}</span>
                      </div>
                      {discountAmount > 0 && (
                        <div className="flex justify-between text-green-600">
                          <span>Discount</span>
                          <span>-${discountAmount.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Shipping</span>
                        <span>{shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}</span>
                      </div>
                      <div className="flex justify-between text-muted-foreground">
                        <span>Tax</span>
                        <span>$0.00</span>
                      </div>
                    </div>

                    <Separator />

                    <div className="flex justify-between font-semibold text-lg">
                      <span>Total</span>
                      <span>${total.toFixed(2)}</span>
                    </div>

                    <Button
                      type="submit"
                      className="w-full"
                      size="lg"
                      disabled={submitting || step !== 'payment'}
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <Lock className="h-4 w-4 mr-2" />
                          Place Order
                        </>
                      )}
                    </Button>

                    {/* Trust Badges */}
                    <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground pt-2">
                      <div className="flex items-center gap-1">
                        <ShieldCheck className="h-4 w-4" />
                        <span>SSL Secured</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Lock className="h-4 w-4" />
                        <span>Encrypted</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </form>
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
