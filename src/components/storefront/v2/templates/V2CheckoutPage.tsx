// V2 Checkout Page Template
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, CreditCard, Truck, MapPin, Lock, Check } from 'lucide-react';
import { V2Header, V2Footer } from '@/components/storefront/v2';
import { Category } from '../V2CategoryGrid';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

export interface ShippingMethod {
  id: string;
  name: string;
  description?: string;
  price: number;
  estimatedDays?: string;
}

export interface PaymentMethod {
  id: string;
  type: 'card' | 'paypal' | 'apple_pay' | 'google_pay' | 'cod';
  name: string;
  icon?: React.ReactNode;
}

export interface CheckoutItem {
  id: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  options?: Record<string, string>;
}

export interface V2CheckoutPageProps {
  store: {
    name: string;
    logo?: string;
  };
  categories: Category[];
  items: CheckoutItem[];
  subtotal: number;
  discountAmount?: number;
  shippingAmount: number;
  taxAmount?: number;
  total: number;
  currency?: string;
  shippingMethods: ShippingMethod[];
  paymentMethods?: PaymentMethod[];
  savedAddresses?: Array<{
    id: string;
    label: string;
    firstName: string;
    lastName: string;
    address: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    phone?: string;
  }>;
  isLoggedIn?: boolean;
  onSubmit?: (data: {
    email: string;
    shippingAddress: Record<string, string>;
    billingAddress?: Record<string, string>;
    shippingMethodId: string;
    paymentMethodId: string;
    saveInfo?: boolean;
  }) => Promise<void>;
  onBack?: () => void;
}

const defaultPaymentMethods: PaymentMethod[] = [
  { id: 'card', type: 'card', name: 'Credit / Debit Card' },
  { id: 'paypal', type: 'paypal', name: 'PayPal' },
  { id: 'cod', type: 'cod', name: 'Cash on Delivery' },
];

export function V2CheckoutPage({
  store,
  categories,
  items,
  subtotal,
  discountAmount = 0,
  shippingAmount,
  taxAmount,
  total,
  currency = '$',
  shippingMethods,
  paymentMethods = defaultPaymentMethods,
  savedAddresses = [],
  isLoggedIn = false,
  onSubmit,
  onBack,
}: V2CheckoutPageProps) {
  const [step, setStep] = useState<'shipping' | 'payment'>('shipping');
  const [email, setEmail] = useState('');
  const [shippingMethodId, setShippingMethodId] = useState(shippingMethods[0]?.id || '');
  const [paymentMethodId, setPaymentMethodId] = useState('card');
  const [sameAsBilling, setSameAsBilling] = useState(true);
  const [saveInfo, setSaveInfo] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    savedAddresses[0]?.id || null
  );

  const [shippingAddress, setShippingAddress] = useState({
    firstName: '',
    lastName: '',
    address: '',
    apartment: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
    phone: '',
  });

  const [billingAddress, setBillingAddress] = useState({ ...shippingAddress });

  const handleShippingChange = (field: string, value: string) => {
    setShippingAddress((prev) => ({ ...prev, [field]: value }));
    if (sameAsBilling) {
      setBillingAddress((prev) => ({ ...prev, [field]: value }));
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await onSubmit?.({
        email,
        shippingAddress,
        billingAddress: sameAsBilling ? undefined : billingAddress,
        shippingMethodId,
        paymentMethodId,
        saveInfo,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedShippingMethod = shippingMethods.find((m) => m.id === shippingMethodId);
  const currentShippingCost = selectedShippingMethod?.price ?? shippingAmount;

  return (
    <div className="min-h-screen bg-background">
      {/* Simple Header */}
      <header className="border-b border-border py-4">
        <div className="container px-4 flex items-center justify-between">
          <a href="/" className="flex items-center gap-2">
            {store.logo ? (
              <img src={store.logo} alt={store.name} className="h-8" />
            ) : (
              <span className="text-xl font-bold">{store.name}</span>
            )}
          </a>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Lock className="h-4 w-4" />
            Secure Checkout
          </div>
        </div>
      </header>

      <div className="container px-4 py-8">
        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-4 mb-8">
          {['Shipping', 'Payment'].map((label, idx) => (
            <React.Fragment key={label}>
              <div className="flex items-center gap-2">
                <div
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors',
                    (step === 'shipping' && idx === 0) || (step === 'payment' && idx <= 1)
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  )}
                >
                  {idx === 0 && step === 'payment' ? <Check className="h-4 w-4" /> : idx + 1}
                </div>
                <span
                  className={cn(
                    'text-sm font-medium',
                    (step === 'shipping' && idx === 0) || (step === 'payment' && idx <= 1)
                      ? 'text-foreground'
                      : 'text-muted-foreground'
                  )}
                >
                  {label}
                </span>
              </div>
              {idx < 1 && <div className="w-12 h-px bg-border" />}
            </React.Fragment>
          ))}
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-7 space-y-6">
            {/* Back Button */}
            <Button variant="ghost" size="sm" onClick={step === 'payment' ? () => setStep('shipping') : onBack}>
              <ChevronLeft className="h-4 w-4 mr-1" />
              {step === 'payment' ? 'Back to Shipping' : 'Back to Cart'}
            </Button>

            {step === 'shipping' && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                {/* Contact */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="h-5 w-5" />
                      Contact Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder="your@email.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Shipping Address */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Truck className="h-5 w-5" />
                      Shipping Address
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {/* Saved Addresses */}
                    {savedAddresses.length > 0 && (
                      <div className="mb-6">
                        <Label className="mb-2 block">Saved Addresses</Label>
                        <RadioGroup value={selectedAddressId || ''} onValueChange={setSelectedAddressId}>
                          {savedAddresses.map((addr) => (
                            <div key={addr.id} className="flex items-start gap-2 p-3 border border-border rounded-lg">
                              <RadioGroupItem value={addr.id} id={addr.id} />
                              <label htmlFor={addr.id} className="flex-1 cursor-pointer">
                                <p className="font-medium">{addr.label}</p>
                                <p className="text-sm text-muted-foreground">
                                  {addr.firstName} {addr.lastName}, {addr.address}, {addr.city}, {addr.state} {addr.postalCode}
                                </p>
                              </label>
                            </div>
                          ))}
                          <div className="flex items-start gap-2 p-3 border border-border rounded-lg">
                            <RadioGroupItem value="new" id="new-address" />
                            <label htmlFor="new-address" className="cursor-pointer">
                              <p className="font-medium">Use a new address</p>
                            </label>
                          </div>
                        </RadioGroup>
                      </div>
                    )}

                    {/* Address Form */}
                    {(!savedAddresses.length || selectedAddressId === 'new') && (
                      <div className="grid gap-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="firstName">First Name</Label>
                            <Input
                              id="firstName"
                              value={shippingAddress.firstName}
                              onChange={(e) => handleShippingChange('firstName', e.target.value)}
                            />
                          </div>
                          <div>
                            <Label htmlFor="lastName">Last Name</Label>
                            <Input
                              id="lastName"
                              value={shippingAddress.lastName}
                              onChange={(e) => handleShippingChange('lastName', e.target.value)}
                            />
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="address">Address</Label>
                          <Input
                            id="address"
                            value={shippingAddress.address}
                            onChange={(e) => handleShippingChange('address', e.target.value)}
                          />
                        </div>
                        <div>
                          <Label htmlFor="apartment">Apartment, suite, etc. (optional)</Label>
                          <Input
                            id="apartment"
                            value={shippingAddress.apartment}
                            onChange={(e) => handleShippingChange('apartment', e.target.value)}
                          />
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                          <div>
                            <Label htmlFor="city">City</Label>
                            <Input
                              id="city"
                              value={shippingAddress.city}
                              onChange={(e) => handleShippingChange('city', e.target.value)}
                            />
                          </div>
                          <div>
                            <Label htmlFor="state">State</Label>
                            <Input
                              id="state"
                              value={shippingAddress.state}
                              onChange={(e) => handleShippingChange('state', e.target.value)}
                            />
                          </div>
                          <div>
                            <Label htmlFor="postalCode">ZIP Code</Label>
                            <Input
                              id="postalCode"
                              value={shippingAddress.postalCode}
                              onChange={(e) => handleShippingChange('postalCode', e.target.value)}
                            />
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="phone">Phone (optional)</Label>
                          <Input
                            id="phone"
                            type="tel"
                            value={shippingAddress.phone}
                            onChange={(e) => handleShippingChange('phone', e.target.value)}
                          />
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Shipping Method */}
                <Card>
                  <CardHeader>
                    <CardTitle>Shipping Method</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <RadioGroup value={shippingMethodId} onValueChange={setShippingMethodId}>
                      {shippingMethods.map((method) => (
                        <div
                          key={method.id}
                          className={cn(
                            'flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors',
                            shippingMethodId === method.id
                              ? 'border-primary bg-primary/5'
                              : 'border-border hover:border-primary/50'
                          )}
                          onClick={() => setShippingMethodId(method.id)}
                        >
                          <div className="flex items-center gap-3">
                            <RadioGroupItem value={method.id} id={method.id} />
                            <div>
                              <p className="font-medium">{method.name}</p>
                              {method.estimatedDays && (
                                <p className="text-sm text-muted-foreground">{method.estimatedDays}</p>
                              )}
                            </div>
                          </div>
                          <span className="font-medium">
                            {method.price === 0 ? 'FREE' : `${currency}${method.price.toFixed(2)}`}
                          </span>
                        </div>
                      ))}
                    </RadioGroup>
                  </CardContent>
                </Card>

                <Button className="w-full" size="lg" onClick={() => setStep('payment')}>
                  Continue to Payment
                </Button>
              </motion.div>
            )}

            {step === 'payment' && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                {/* Payment Method */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CreditCard className="h-5 w-5" />
                      Payment Method
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <RadioGroup value={paymentMethodId} onValueChange={setPaymentMethodId}>
                      {paymentMethods.map((method) => (
                        <div
                          key={method.id}
                          className={cn(
                            'flex items-center gap-3 p-4 border rounded-lg cursor-pointer transition-colors',
                            paymentMethodId === method.id
                              ? 'border-primary bg-primary/5'
                              : 'border-border hover:border-primary/50'
                          )}
                          onClick={() => setPaymentMethodId(method.id)}
                        >
                          <RadioGroupItem value={method.id} id={method.id} />
                          <span className="font-medium">{method.name}</span>
                        </div>
                      ))}
                    </RadioGroup>

                    {paymentMethodId === 'card' && (
                      <div className="mt-6 space-y-4">
                        <div>
                          <Label htmlFor="cardNumber">Card Number</Label>
                          <Input id="cardNumber" placeholder="1234 5678 9012 3456" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="expiry">Expiry</Label>
                            <Input id="expiry" placeholder="MM/YY" />
                          </div>
                          <div>
                            <Label htmlFor="cvv">CVV</Label>
                            <Input id="cvv" placeholder="123" />
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="cardName">Name on Card</Label>
                          <Input id="cardName" placeholder="John Doe" />
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Billing Address */}
                <Card>
                  <CardHeader>
                    <CardTitle>Billing Address</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2 mb-4">
                      <Checkbox
                        id="sameAsBilling"
                        checked={sameAsBilling}
                        onCheckedChange={(checked) => setSameAsBilling(!!checked)}
                      />
                      <Label htmlFor="sameAsBilling" className="cursor-pointer">
                        Same as shipping address
                      </Label>
                    </div>
                    {!sameAsBilling && (
                      <div className="grid gap-4">
                        {/* Billing address form - similar to shipping */}
                        <p className="text-sm text-muted-foreground">Billing address form here...</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Save Info */}
                {!isLoggedIn && (
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="saveInfo"
                      checked={saveInfo}
                      onCheckedChange={(checked) => setSaveInfo(!!checked)}
                    />
                    <Label htmlFor="saveInfo" className="cursor-pointer">
                      Save this information for next time
                    </Label>
                  </div>
                )}

                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Processing...' : `Pay ${currency}${total.toFixed(2)}`}
                </Button>
              </motion.div>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-5">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Items */}
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {items.map((item) => (
                    <div key={item.id} className="flex gap-3">
                      <div className="relative">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-16 h-16 rounded-md object-cover"
                        />
                        <span className="absolute -top-2 -right-2 w-5 h-5 bg-muted-foreground text-white text-xs rounded-full flex items-center justify-center">
                          {item.quantity}
                        </span>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium line-clamp-1">{item.name}</p>
                        {item.options && (
                          <p className="text-xs text-muted-foreground">
                            {Object.values(item.options).join(' / ')}
                          </p>
                        )}
                      </div>
                      <span className="text-sm font-medium">
                        {currency}{(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <Separator />

                {/* Totals */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{currency}{subtotal.toFixed(2)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Discount</span>
                      <span>-{currency}{discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping</span>
                    <span>
                      {currentShippingCost === 0 ? (
                        <span className="text-green-600">FREE</span>
                      ) : (
                        `${currency}${currentShippingCost.toFixed(2)}`
                      )}
                    </span>
                  </div>
                  {taxAmount !== undefined && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Tax</span>
                      <span>{currency}{taxAmount.toFixed(2)}</span>
                    </div>
                  )}
                </div>

                <Separator />

                <div className="flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span>{currency}{total.toFixed(2)}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
