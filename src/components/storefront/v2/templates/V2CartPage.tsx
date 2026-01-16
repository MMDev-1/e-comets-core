// V2 Cart Page Template
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight, Tag, Truck, X } from 'lucide-react';
import { V2Header, V2Footer, V2Breadcrumbs, V2ProductCarousel } from '@/components/storefront/v2';
import { V2ProductCardProps } from '../V2ProductCard';
import { Category } from '../V2CategoryGrid';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

export interface CartItem {
  id: string;
  productId: string;
  variantId?: string;
  name: string;
  image: string;
  price: number;
  compareAtPrice?: number;
  quantity: number;
  maxQuantity?: number;
  options?: Record<string, string>;
  slug: string;
}

export interface V2CartPageProps {
  store: {
    name: string;
    logo?: string;
  };
  categories: Category[];
  items: CartItem[];
  subtotal: number;
  discountAmount?: number;
  discountCode?: string;
  shippingAmount?: number;
  taxAmount?: number;
  total: number;
  freeShippingThreshold?: number;
  currency?: string;
  suggestedProducts?: Omit<V2ProductCardProps, 'onQuickView' | 'onAddToWishlist' | 'onAddToCart'>[];
  cartItemCount?: number;
  wishlistCount?: number;
  onUpdateQuantity?: (itemId: string, quantity: number) => void;
  onRemoveItem?: (itemId: string) => void;
  onApplyDiscount?: (code: string) => Promise<boolean>;
  onRemoveDiscount?: () => void;
  onCheckout?: () => void;
  onContinueShopping?: () => void;
}

export function V2CartPage({
  store,
  categories,
  items,
  subtotal,
  discountAmount = 0,
  discountCode,
  shippingAmount,
  taxAmount,
  total,
  freeShippingThreshold,
  currency = '$',
  suggestedProducts = [],
  cartItemCount = 0,
  wishlistCount = 0,
  onUpdateQuantity,
  onRemoveItem,
  onApplyDiscount,
  onRemoveDiscount,
  onCheckout,
  onContinueShopping,
}: V2CartPageProps) {
  const [promoCode, setPromoCode] = useState('');
  const [applyingPromo, setApplyingPromo] = useState(false);
  const [promoError, setPromoError] = useState<string | null>(null);

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) return;
    setPromoError(null);
    setApplyingPromo(true);

    try {
      const success = await onApplyDiscount?.(promoCode);
      if (!success) {
        setPromoError('Invalid promo code');
      } else {
        setPromoCode('');
      }
    } catch {
      setPromoError('Failed to apply promo code');
    } finally {
      setApplyingPromo(false);
    }
  };

  const remainingForFreeShipping = freeShippingThreshold
    ? Math.max(0, freeShippingThreshold - subtotal)
    : 0;

  const freeShippingProgress = freeShippingThreshold
    ? Math.min(100, (subtotal / freeShippingThreshold) * 100)
    : 0;

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <V2Header
          storeName={store.name}
          logo={store.logo}
          navigation={categories.map(c => ({ id: c.id, label: c.name, href: `/categories/${c.slug}` }))}
          cartCount={0}
          wishlistCount={wishlistCount}
        />

        <div className="container px-4 py-16">
          <div className="text-center max-w-md mx-auto">
            <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="h-12 w-12 text-muted-foreground" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2">Your cart is empty</h1>
            <p className="text-muted-foreground mb-6">
              Looks like you haven't added any items to your cart yet.
            </p>
            <Button size="lg" onClick={onContinueShopping}>
              Continue Shopping
            </Button>
          </div>

          {suggestedProducts.length > 0 && (
            <div className="mt-16">
              <V2ProductCarousel
                title="You Might Like"
                products={suggestedProducts}
                slidesToShow={4}
                showArrows
              />
            </div>
          )}
        </div>

        <V2Footer storeName={store.name} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <V2Header
        storeName={store.name}
        logo={store.logo}
        navigation={categories.map(c => ({ id: c.id, label: c.name, href: `/categories/${c.slug}` }))}
        cartCount={cartItemCount}
        wishlistCount={wishlistCount}
      />

      <div className="container px-4 py-8">
        <V2Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: 'Cart', href: '/cart' },
          ]}
        />

        <h1 className="text-3xl font-bold text-foreground mt-6 mb-8">Shopping Cart</h1>

        {/* Free Shipping Progress */}
        {freeShippingThreshold && (
          <motion.div
            className="mb-8 p-4 bg-muted rounded-lg"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-3 mb-2">
              <Truck className="h-5 w-5 text-primary" />
              {remainingForFreeShipping > 0 ? (
                <span className="text-sm">
                  Add <strong>{currency}{remainingForFreeShipping.toFixed(2)}</strong> more to get{' '}
                  <strong>FREE shipping!</strong>
                </span>
              ) : (
                <span className="text-sm font-medium text-green-600">
                  🎉 You qualify for FREE shipping!
                </span>
              )}
            </div>
            <div className="w-full bg-border rounded-full h-2">
              <motion.div
                className="bg-primary h-2 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${freeShippingProgress}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </motion.div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {/* Header */}
            <div className="hidden md:grid grid-cols-12 gap-4 pb-4 border-b border-border text-sm font-medium text-muted-foreground">
              <div className="col-span-6">Product</div>
              <div className="col-span-2 text-center">Price</div>
              <div className="col-span-2 text-center">Quantity</div>
              <div className="col-span-2 text-right">Total</div>
            </div>

            {/* Items */}
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  className="grid grid-cols-12 gap-4 py-4 border-b border-border items-center"
                >
                  {/* Product */}
                  <div className="col-span-12 md:col-span-6 flex gap-4">
                    <a href={`/products/${item.slug}`} className="flex-shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-20 md:w-24 md:h-24 rounded-lg object-cover"
                      />
                    </a>
                    <div className="flex-1">
                      <a
                        href={`/products/${item.slug}`}
                        className="font-medium text-foreground hover:text-primary transition-colors line-clamp-2"
                      >
                        {item.name}
                      </a>
                      {item.options && Object.entries(item.options).length > 0 && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {Object.entries(item.options)
                            .map(([key, value]) => `${key}: ${value}`)
                            .join(', ')}
                        </p>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive mt-2 p-0 h-auto md:hidden"
                        onClick={() => onRemoveItem?.(item.id)}
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Remove
                      </Button>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="col-span-4 md:col-span-2 text-center">
                    <span className="md:hidden text-sm text-muted-foreground mr-2">Price:</span>
                    <span className="font-medium">
                      {currency}{item.price.toFixed(2)}
                    </span>
                    {item.compareAtPrice && item.compareAtPrice > item.price && (
                      <span className="text-sm text-muted-foreground line-through ml-2">
                        {currency}{item.compareAtPrice.toFixed(2)}
                      </span>
                    )}
                  </div>

                  {/* Quantity */}
                  <div className="col-span-4 md:col-span-2 flex justify-center">
                    <div className="flex items-center border border-border rounded-md">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 rounded-r-none"
                        onClick={() => onUpdateQuantity?.(item.id, Math.max(1, item.quantity - 1))}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-8 text-center text-sm">{item.quantity}</span>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 rounded-l-none"
                        onClick={() =>
                          onUpdateQuantity?.(
                            item.id,
                            Math.min(item.maxQuantity || 99, item.quantity + 1)
                          )
                        }
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>

                  {/* Total */}
                  <div className="col-span-4 md:col-span-2 text-right">
                    <span className="md:hidden text-sm text-muted-foreground mr-2">Total:</span>
                    <span className="font-semibold">
                      {currency}{(item.price * item.quantity).toFixed(2)}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="ml-2 text-muted-foreground hover:text-destructive hidden md:inline-flex"
                      onClick={() => onRemoveItem?.(item.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Continue Shopping */}
            <Button variant="outline" onClick={onContinueShopping}>
              Continue Shopping
            </Button>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Promo Code */}
                {!discountCode ? (
                  <div>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Promo code"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                      />
                      <Button
                        variant="outline"
                        onClick={handleApplyPromo}
                        disabled={applyingPromo}
                      >
                        Apply
                      </Button>
                    </div>
                    {promoError && (
                      <p className="text-sm text-destructive mt-1">{promoError}</p>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-2 text-green-700">
                      <Tag className="h-4 w-4" />
                      <span className="font-medium">{discountCode}</span>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-green-700"
                      onClick={onRemoveDiscount}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}

                <Separator />

                {/* Summary Lines */}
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
                  {shippingAmount !== undefined && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Shipping</span>
                      <span>
                        {shippingAmount === 0 ? (
                          <span className="text-green-600">FREE</span>
                        ) : (
                          `${currency}${shippingAmount.toFixed(2)}`
                        )}
                      </span>
                    </div>
                  )}
                  {taxAmount !== undefined && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Tax</span>
                      <span>{currency}{taxAmount.toFixed(2)}</span>
                    </div>
                  )}
                </div>

                <Separator />

                {/* Total */}
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span>{currency}{total.toFixed(2)}</span>
                </div>

                {/* Checkout Button */}
                <Button className="w-full" size="lg" onClick={onCheckout}>
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>

                {/* Security Note */}
                <p className="text-xs text-muted-foreground text-center">
                  Secure checkout powered by Stripe
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Suggested Products */}
        {suggestedProducts.length > 0 && (
          <div className="mt-16">
            <V2ProductCarousel
              title="You Might Also Like"
              products={suggestedProducts}
              slidesToShow={4}
              showArrows
            />
          </div>
        )}
      </div>

      <V2Footer storeName={store.name} />
    </div>
  );
}
