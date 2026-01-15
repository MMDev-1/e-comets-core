import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ShoppingBag, User, Lock, Truck, CreditCard, Banknote, ArrowRightLeft, Tag, Check, X } from 'lucide-react';
import { CustomerAuth } from '@/components/storefront/CustomerAuth';
import { ThemeId, applyThemeToDocument } from '@/lib/themes';
import { StorefrontShell } from '@/components/storefront/StorefrontShell';

interface Category {
  id: string;
  name: string;
  slug: string;
  image_url?: string | null;
  parent_id: string | null;
}

interface SavedAddress {
  id: string;
  label: string;
  first_name: string;
  last_name: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string | null;
  postal_code: string;
  country: string;
  phone: string | null;
  is_default: boolean;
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

interface StoreData {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  logo_url?: string | null;
  banner_url?: string | null;
  theme: string;
  settings?: any;
}

const paymentIcons: Record<string, React.ReactNode> = {
  cod: <Banknote className="h-4 w-4" />,
  wish_transfer: <ArrowRightLeft className="h-4 w-4" />,
  bank_transfer: <CreditCard className="h-4 w-4" />,
};

export default function Checkout() {
  const { storeSlug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cartItems, cartTotal, clearCart } = useCart();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);
  const [store, setStore] = useState<StoreData | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | 'new'>('new');
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [shippingMethods, setShippingMethods] = useState<ShippingMethod[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedShippingId, setSelectedShippingId] = useState<string>('');
  const [selectedPaymentId, setSelectedPaymentId] = useState<string>('');
  
  // Discount code state
  const [discountCode, setDiscountCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<{
    code: string;
    type: 'percentage' | 'fixed';
    value: number;
    amount: number;
  } | null>(null);
  const [applyingDiscount, setApplyingDiscount] = useState(false);

  const [form, setForm] = useState({
    email: '', firstName: '', lastName: '', phone: '',
    address: '', city: '', state: '', zipCode: '', country: 'United States',
  });

  useEffect(() => {
    async function fetchData() {
      const { data: storeData } = await supabase
        .from('stores')
        .select('id, name, slug, description, logo_url, banner_url, theme, settings')
        .eq('slug', storeSlug)
        .eq('is_active', true)
        .maybeSingle();

      if (storeData) {
        setStore(storeData);
        applyThemeToDocument(storeData.theme as ThemeId, false);

        // Fetch categories
        const { data: cats } = await supabase
          .from('categories')
          .select('id, name, slug, image_url, parent_id')
          .eq('store_id', storeData.id)
          .eq('is_active', true)
          .order('sort_order');
        
        if (cats) setCategories(cats);

        const { data: shipping } = await supabase
          .from('shipping_methods')
          .select('id, name, description, price, estimated_days_min, estimated_days_max')
          .eq('store_id', storeData.id)
          .eq('is_active', true)
          .order('sort_order');
        
        if (shipping?.length) {
          setShippingMethods(shipping);
          setSelectedShippingId(shipping[0].id);
        }

        const { data: payments } = await supabase
          .from('payment_methods')
          .select('id, type, name, instructions')
          .eq('store_id', storeData.id)
          .eq('is_active', true)
          .order('sort_order');
        
        if (payments?.length) {
          setPaymentMethods(payments);
          setSelectedPaymentId(payments[0].id);
        }

        if (user) {
          const { data: customer } = await supabase
            .from('customers')
            .select('id, email, first_name, last_name, phone')
            .eq('store_id', storeData.id)
            .eq('user_id', user.id)
            .maybeSingle();

          if (customer) {
            setCustomerId(customer.id);
            setForm(prev => ({ 
              ...prev, 
              email: customer.email, 
              firstName: customer.first_name || '', 
              lastName: customer.last_name || '', 
              phone: customer.phone || '' 
            }));
            
            const { data: addresses } = await supabase
              .from('customer_addresses')
              .select('*')
              .eq('customer_id', customer.id)
              .order('is_default', { ascending: false });
            
            if (addresses?.length) {
              setSavedAddresses(addresses);
              const defaultAddr = addresses.find(a => a.is_default);
              if (defaultAddr) { 
                setSelectedAddressId(defaultAddr.id); 
                applyAddressToForm(defaultAddr); 
              }
            }
          }
        }
      }
      setDataLoading(false);
    }
    fetchData();
    return () => { document.documentElement.removeAttribute('style'); };
  }, [storeSlug, user]);

  const selectedShipping = shippingMethods.find(s => s.id === selectedShippingId);
  const shippingCost = selectedShipping?.price || 0;
  const discountAmount = appliedDiscount?.amount || 0;
  const orderTotal = Math.max(0, cartTotal + shippingCost - discountAmount);
  const selectedPayment = paymentMethods.find(p => p.id === selectedPaymentId);

  async function applyDiscountCode() {
    if (!discountCode.trim() || !store) return;
    
    setApplyingDiscount(true);
    try {
      const { data: discount, error } = await supabase
        .from('discount_codes')
        .select('*')
        .eq('store_id', store.id)
        .eq('code', discountCode.toUpperCase())
        .eq('is_active', true)
        .maybeSingle();

      if (error || !discount) {
        toast({ variant: 'destructive', title: 'Invalid discount code' });
        setApplyingDiscount(false);
        return;
      }

      // Check if minimum order is met
      if (discount.minimum_order && cartTotal < discount.minimum_order) {
        toast({ 
          variant: 'destructive', 
          title: 'Minimum order not met', 
          description: `This code requires a minimum order of $${discount.minimum_order}` 
        });
        setApplyingDiscount(false);
        return;
      }

      // Check max uses
      if (discount.max_uses && discount.used_count >= discount.max_uses) {
        toast({ variant: 'destructive', title: 'Discount code has reached its usage limit' });
        setApplyingDiscount(false);
        return;
      }

      // Check date validity
      const now = new Date();
      if (discount.starts_at && new Date(discount.starts_at) > now) {
        toast({ variant: 'destructive', title: 'This discount code is not yet active' });
        setApplyingDiscount(false);
        return;
      }
      if (discount.ends_at && new Date(discount.ends_at) < now) {
        toast({ variant: 'destructive', title: 'This discount code has expired' });
        setApplyingDiscount(false);
        return;
      }

      // Calculate discount amount
      const amount = discount.discount_type === 'percentage' 
        ? cartTotal * (discount.discount_value / 100)
        : discount.discount_value;

      setAppliedDiscount({
        code: discount.code,
        type: discount.discount_type as 'percentage' | 'fixed',
        value: discount.discount_value,
        amount: Math.min(amount, cartTotal), // Can't discount more than cart total
      });

      toast({ title: 'Discount applied!', description: `You saved $${Math.min(amount, cartTotal).toFixed(2)}` });
    } catch (err) {
      toast({ variant: 'destructive', title: 'Failed to apply discount' });
    }
    setApplyingDiscount(false);
  }

  function removeDiscount() {
    setAppliedDiscount(null);
    setDiscountCode('');
  }

  function applyAddressToForm(address: SavedAddress) {
    setForm(prev => ({ 
      ...prev, 
      firstName: address.first_name, 
      lastName: address.last_name, 
      phone: address.phone || '', 
      address: address.address_line1 + (address.address_line2 ? `, ${address.address_line2}` : ''), 
      city: address.city, 
      state: address.state || '', 
      zipCode: address.postal_code, 
      country: address.country 
    }));
  }

  function handleAddressSelection(value: string) {
    setSelectedAddressId(value);
    if (value !== 'new') {
      const address = savedAddresses.find(a => a.id === value);
      if (address) applyAddressToForm(address);
    } else {
      setForm(prev => ({ ...prev, address: '', city: '', state: '', zipCode: '', country: 'United States' }));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.email || !form.firstName || !form.lastName || !form.address) {
      toast({ variant: 'destructive', title: 'Please fill in all required fields' }); 
      return;
    }
    if (shippingMethods.length > 0 && !selectedShippingId) {
      toast({ variant: 'destructive', title: 'Please select a shipping method' }); 
      return;
    }
    if (paymentMethods.length > 0 && !selectedPaymentId) {
      toast({ variant: 'destructive', title: 'Please select a payment method' }); 
      return;
    }
    
    setLoading(true);
    try {
      if (!store) throw new Error('Store not found');

      let finalCustomerId = customerId;
      if (!finalCustomerId) {
        const { data: existingCustomer } = await supabase.from('customers').select('id').eq('store_id', store.id).eq('email', form.email).maybeSingle();
        if (existingCustomer) { 
          finalCustomerId = existingCustomer.id; 
        } else {
          const { data: newCustomer, error } = await supabase.from('customers').insert({ 
            store_id: store.id, 
            email: form.email, 
            first_name: form.firstName, 
            last_name: form.lastName, 
            phone: form.phone || null, 
            user_id: user?.id || null 
          }).select('id').single();
          if (error) throw error;
          finalCustomerId = newCustomer.id;
        }
      }

      const newOrderNumber = `ORD-${Date.now().toString(36).toUpperCase()}`;
      const shippingAddress = { 
        first_name: form.firstName, 
        last_name: form.lastName, 
        address_line1: form.address, 
        city: form.city, 
        state: form.state, 
        postal_code: form.zipCode, 
        country: form.country 
      };
      
      const { data: order, error: orderError } = await supabase.from('orders').insert({ 
        store_id: store.id, 
        customer_id: finalCustomerId, 
        order_number: newOrderNumber, 
        status: 'pending', 
        subtotal: cartTotal, 
        discount_amount: discountAmount,
        shipping_amount: shippingCost,
        total: orderTotal, 
        shipping_address: shippingAddress, 
        billing_address: shippingAddress,
        shipping_method_id: selectedShippingId || null,
        payment_method: selectedPayment?.type || null,
        notes: appliedDiscount ? `Discount code: ${appliedDiscount.code}` : null,
      }).select('id').single();
      if (orderError) throw orderError;

      // Update discount code usage count
      if (appliedDiscount) {
        const { data: discountData } = await supabase
          .from('discount_codes')
          .select('used_count')
          .eq('code', appliedDiscount.code)
          .eq('store_id', store.id)
          .single();
        
        if (discountData) {
          await supabase
            .from('discount_codes')
            .update({ used_count: (discountData.used_count || 0) + 1 })
            .eq('code', appliedDiscount.code)
            .eq('store_id', store.id);
        }
      }

      const orderItems = cartItems.map((item) => ({ 
        order_id: order.id, 
        product_id: item.id, 
        name: item.name, 
        quantity: item.quantity, 
        unit_price: item.price, 
        total: item.price * item.quantity 
      }));
      await supabase.from('order_items').insert(orderItems);
      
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
      
      await supabase.from('customers').update({ total_orders: 1, total_spent: orderTotal }).eq('id', finalCustomerId);
      try { 
        await supabase.functions.invoke('send-order-email', { body: { orderId: order.id, type: 'confirmation' } }); 
      } catch {}

      clearCart();
      navigate(`/store/${storeSlug}/order-confirmation/${order.id}`);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Order failed', description: error.message });
    }
    setLoading(false);
  }

  if (dataLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-12 w-12 rounded-full border-2 border-foreground/20 border-t-foreground animate-spin" />
      </div>
    );
  }

  if (!store) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">Store not found</p>
      </div>
    );
  }

  // Empty cart
  if (cartItems.length === 0) {
    return (
      <StorefrontShell
        store={store}
        categories={categories}
        breadcrumbs={[
          { label: 'Bag', href: `/store/${storeSlug}/cart` },
          { label: 'Checkout' }
        ]}
        pageTitle="Your Bag is Empty"
      >
        <div className="container mx-auto px-4 py-16 text-center">
          <ShoppingBag className="h-16 w-16 mx-auto text-muted-foreground/20 mb-6" strokeWidth={1} />
          <Button asChild className="h-12 px-8 bg-foreground text-background hover:bg-foreground/90">
            <Link to={`/store/${storeSlug}`}>Continue Shopping</Link>
          </Button>
        </div>
      </StorefrontShell>
    );
  }

  return (
    <StorefrontShell
      store={store}
      categories={categories}
      breadcrumbs={[
        { label: 'Bag', href: `/store/${storeSlug}/cart` },
        { label: 'Checkout' }
      ]}
      pageTitle="Checkout"
      showWhatsApp={false}
    >
      <form onSubmit={handleSubmit}>
        <div className="container mx-auto px-4 py-8 md:py-12">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-16">
            {/* Form */}
            <div className="lg:col-span-7">
              <div className="space-y-8">
                {/* Sign In Prompt */}
                {!user && (
                  <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                    <span className="text-sm text-muted-foreground">Already have an account?</span>
                    <Button 
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setAuthDialogOpen(true)}
                      className="gap-2"
                    >
                      <User className="h-4 w-4" />
                      Sign In
                    </Button>
                  </div>
                )}

                {/* Contact Information */}
                <div className="space-y-6">
                  <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-foreground">
                    Contact Information
                  </h2>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="email" className="text-sm text-muted-foreground mb-2 block">Email *</Label>
                      <Input 
                        id="email" 
                        type="email" 
                        value={form.email} 
                        onChange={(e) => setForm({ ...form, email: e.target.value })} 
                        required 
                        className="h-12 border-border/50 bg-transparent focus:border-foreground"
                      />
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="firstName" className="text-sm text-muted-foreground mb-2 block">First Name *</Label>
                        <Input 
                          id="firstName" 
                          value={form.firstName} 
                          onChange={(e) => setForm({ ...form, firstName: e.target.value })} 
                          required 
                          className="h-12 border-border/50 bg-transparent focus:border-foreground"
                        />
                      </div>
                      <div>
                        <Label htmlFor="lastName" className="text-sm text-muted-foreground mb-2 block">Last Name *</Label>
                        <Input 
                          id="lastName" 
                          value={form.lastName} 
                          onChange={(e) => setForm({ ...form, lastName: e.target.value })} 
                          required 
                          className="h-12 border-border/50 bg-transparent focus:border-foreground"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="phone" className="text-sm text-muted-foreground mb-2 block">Phone (optional)</Label>
                      <Input 
                        id="phone" 
                        type="tel" 
                        value={form.phone} 
                        onChange={(e) => setForm({ ...form, phone: e.target.value })} 
                        className="h-12 border-border/50 bg-transparent focus:border-foreground"
                      />
                    </div>
                  </div>
                </div>

                <Separator className="bg-border/30" />

                {/* Saved Addresses */}
                {savedAddresses.length > 0 && (
                  <>
                    <div className="space-y-4">
                      <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-foreground">
                        Saved Addresses
                      </h2>
                      <RadioGroup value={selectedAddressId} onValueChange={handleAddressSelection}>
                        <div className="grid sm:grid-cols-2 gap-4">
                          {savedAddresses.map(address => (
                            <label 
                              key={address.id} 
                              className={`flex items-start gap-3 p-4 border cursor-pointer transition-all ${
                                selectedAddressId === address.id 
                                  ? 'border-foreground bg-muted/20' 
                                  : 'border-border/50 hover:border-border'
                              }`}
                            >
                              <RadioGroupItem value={address.id} className="mt-0.5" />
                              <div className="text-sm">
                                <div className="font-medium text-foreground">{address.label}</div>
                                <div className="text-muted-foreground mt-1">
                                  {address.first_name} {address.last_name}<br />
                                  {address.address_line1}<br />
                                  {address.city}, {address.state} {address.postal_code}
                                </div>
                              </div>
                            </label>
                          ))}
                          <label 
                            className={`flex items-center gap-3 p-4 border cursor-pointer transition-all ${
                              selectedAddressId === 'new' 
                                ? 'border-foreground bg-muted/20' 
                                : 'border-border/50 hover:border-border'
                            }`}
                          >
                            <RadioGroupItem value="new" />
                            <span className="text-sm">Use a new address</span>
                          </label>
                        </div>
                      </RadioGroup>
                    </div>
                    <Separator className="bg-border/30" />
                  </>
                )}

                {/* Shipping Address */}
                <div className="space-y-6">
                  <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-foreground">
                    Shipping Address
                  </h2>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="address" className="text-sm text-muted-foreground mb-2 block">Address *</Label>
                      <Input 
                        id="address" 
                        value={form.address} 
                        onChange={(e) => setForm({ ...form, address: e.target.value })} 
                        required 
                        className="h-12 border-border/50 bg-transparent focus:border-foreground"
                      />
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="city" className="text-sm text-muted-foreground mb-2 block">City</Label>
                        <Input 
                          id="city" 
                          value={form.city} 
                          onChange={(e) => setForm({ ...form, city: e.target.value })} 
                          className="h-12 border-border/50 bg-transparent focus:border-foreground"
                        />
                      </div>
                      <div>
                        <Label htmlFor="state" className="text-sm text-muted-foreground mb-2 block">State / Province</Label>
                        <Input 
                          id="state" 
                          value={form.state} 
                          onChange={(e) => setForm({ ...form, state: e.target.value })} 
                          className="h-12 border-border/50 bg-transparent focus:border-foreground"
                        />
                      </div>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="zipCode" className="text-sm text-muted-foreground mb-2 block">ZIP / Postal Code</Label>
                        <Input 
                          id="zipCode" 
                          value={form.zipCode} 
                          onChange={(e) => setForm({ ...form, zipCode: e.target.value })} 
                          className="h-12 border-border/50 bg-transparent focus:border-foreground"
                        />
                      </div>
                      <div>
                        <Label htmlFor="country" className="text-sm text-muted-foreground mb-2 block">Country</Label>
                        <Input 
                          id="country" 
                          value={form.country} 
                          onChange={(e) => setForm({ ...form, country: e.target.value })} 
                          className="h-12 border-border/50 bg-transparent focus:border-foreground"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Shipping Method */}
                {shippingMethods.length > 0 && (
                  <>
                    <Separator className="bg-border/30" />
                    <div className="space-y-4">
                      <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-foreground flex items-center gap-2">
                        <Truck className="h-4 w-4" />
                        Shipping Method
                      </h2>
                      <RadioGroup value={selectedShippingId} onValueChange={setSelectedShippingId}>
                        <div className="space-y-3">
                          {shippingMethods.map(method => (
                            <label 
                              key={method.id} 
                              className={`flex items-center justify-between p-4 border cursor-pointer transition-all ${
                                selectedShippingId === method.id 
                                  ? 'border-foreground bg-muted/20' 
                                  : 'border-border/50 hover:border-border'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <RadioGroupItem value={method.id} />
                                <div>
                                  <p className="text-sm font-medium text-foreground">{method.name}</p>
                                  {method.description && (
                                    <p className="text-xs text-muted-foreground mt-0.5">{method.description}</p>
                                  )}
                                  {method.estimated_days_min && method.estimated_days_max && (
                                    <p className="text-xs text-muted-foreground mt-1">
                                      {method.estimated_days_min}-{method.estimated_days_max} business days
                                    </p>
                                  )}
                                </div>
                              </div>
                              <span className="text-sm font-medium text-foreground">
                                {method.price === 0 ? 'Free' : `$${method.price.toFixed(2)}`}
                              </span>
                            </label>
                          ))}
                        </div>
                      </RadioGroup>
                    </div>
                  </>
                )}

                {/* Payment Method */}
                {paymentMethods.length > 0 && (
                  <>
                    <Separator className="bg-border/30" />
                    <div className="space-y-4">
                      <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-foreground flex items-center gap-2">
                        <CreditCard className="h-4 w-4" />
                        Payment Method
                      </h2>
                      <RadioGroup value={selectedPaymentId} onValueChange={setSelectedPaymentId}>
                        <div className="space-y-3">
                          {paymentMethods.map(method => (
                            <label 
                              key={method.id} 
                              className={`block p-4 border cursor-pointer transition-all ${
                                selectedPaymentId === method.id 
                                  ? 'border-foreground bg-muted/20' 
                                  : 'border-border/50 hover:border-border'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <RadioGroupItem value={method.id} />
                                <div className="flex items-center gap-2">
                                  {paymentIcons[method.type]}
                                  <span className="text-sm font-medium text-foreground">{method.name}</span>
                                </div>
                              </div>
                              {selectedPaymentId === method.id && method.instructions && (
                                <p className="mt-3 ml-6 text-xs text-muted-foreground bg-muted/30 p-3">
                                  {method.instructions}
                                </p>
                              )}
                            </label>
                          ))}
                        </div>
                      </RadioGroup>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-24">
                <div className="bg-muted/20 p-6 md:p-8">
                  <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-foreground mb-6">
                    Order Summary
                  </h2>

                  {/* Items */}
                  <div className="space-y-4 mb-6">
                    {cartItems.map((item) => (
                      <div key={item.id} className="flex gap-4">
                        <div className="w-16 aspect-[3/4] bg-muted/30 flex-shrink-0 relative overflow-hidden">
                          {item.image ? (
                            <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center">
                              <ShoppingBag className="h-4 w-4 text-muted-foreground/20" />
                            </div>
                          )}
                          <span className="absolute -top-1 -right-1 h-5 w-5 bg-foreground text-background text-xs flex items-center justify-center rounded-full">
                            {item.quantity}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium text-foreground line-clamp-1">{item.name}</h4>
                          <p className="text-sm text-muted-foreground mt-1">${item.price.toFixed(2)}</p>
                        </div>
                        <span className="text-sm font-medium text-foreground">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <Separator className="bg-border/30 my-6" />

                  {/* Discount Code Input */}
                  <div className="mb-6">
                    <h3 className="text-xs font-medium uppercase tracking-[0.15em] text-foreground mb-3 flex items-center gap-2">
                      <Tag className="h-3 w-3" />
                      Discount Code
                    </h3>
                    {appliedDiscount ? (
                      <div className="flex items-center justify-between p-3 bg-primary/10 border border-primary/20 rounded">
                        <div className="flex items-center gap-2">
                          <Check className="h-4 w-4 text-primary" />
                          <span className="text-sm font-medium">{appliedDiscount.code}</span>
                          <span className="text-xs text-muted-foreground">
                            ({appliedDiscount.type === 'percentage' ? `${appliedDiscount.value}%` : `$${appliedDiscount.value}`} off)
                          </span>
                        </div>
                        <button 
                          type="button"
                          onClick={removeDiscount}
                          className="h-6 w-6 rounded-full hover:bg-muted flex items-center justify-center"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <Input
                          value={discountCode}
                          onChange={(e) => setDiscountCode(e.target.value.toUpperCase())}
                          placeholder="Enter code"
                          className="h-10 flex-1 border-border/50 bg-transparent uppercase"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          onClick={applyDiscountCode}
                          disabled={applyingDiscount || !discountCode.trim()}
                          className="h-10 px-4"
                        >
                          {applyingDiscount ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Apply'}
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-medium text-foreground">${cartTotal.toFixed(2)}</span>
                    </div>
                    {appliedDiscount && (
                      <div className="flex justify-between text-sm">
                        <span className="text-primary">Discount ({appliedDiscount.code})</span>
                        <span className="font-medium text-primary">-${appliedDiscount.amount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Shipping</span>
                      <span className="font-medium text-foreground">
                        {shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`}
                      </span>
                    </div>
                  </div>

                  <Separator className="bg-border/30 my-6" />

                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-foreground">Total</span>
                    <span className="text-lg font-medium text-foreground">${orderTotal.toFixed(2)}</span>
                  </div>

                  <Button 
                    type="submit" 
                    disabled={loading}
                    className="w-full h-12 mt-6 bg-foreground text-background hover:bg-foreground/90 text-xs font-medium uppercase tracking-wider"
                  >
                    {loading ? (
                      <><Loader2 className="h-4 w-4 animate-spin mr-2" />Processing...</>
                    ) : (
                      'Place Order'
                    )}
                  </Button>

                  <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                    <Lock className="h-3 w-3" />
                    <span>Secure checkout</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* Auth Dialog */}
      <Dialog open={authDialogOpen} onOpenChange={setAuthDialogOpen}>
        <DialogContent className="max-w-md p-0 border-border/50">
          <CustomerAuth 
            storeSlug={storeSlug || ''} 
            storeId={store?.id || ''}
            storeName={store?.name || ''}
            onSuccess={() => setAuthDialogOpen(false)} 
          />
        </DialogContent>
      </Dialog>
    </StorefrontShell>
  );
}
