'use client';

import { useState, useCallback } from 'react';
import { api } from '@/lib/api';

interface CartItem {
  id: string;
  variantId?: string;
  quantity: number;
  price: number;
  name: string;
}

interface LineItem {
  productId: string;
  variantId?: string;
  name: string;
  quantity: number;
  unitPrice: number;
  total: number;
  error?: string;
}

interface ShippingMethodInfo {
  id: string;
  name: string;
}

interface DiscountInfo {
  code: string;
  type: string;
  value: number;
  amount: number;
}

interface ValidationResult {
  valid: boolean;
  subtotal: number;
  shippingAmount: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
  lineItems: LineItem[];
  shippingMethod: ShippingMethodInfo | null;
  discount: DiscountInfo | null;
  errors: string[];
}

export function useCheckoutValidation(storeSlug: string) {
  const [validating, setValidating] = useState(false);
  const [result, setResult] = useState<ValidationResult | null>(null);

  const validateCart = useCallback(
    async (
      cartItems: CartItem[],
      shippingMethodId?: string,
      discountCode?: string,
    ): Promise<ValidationResult | null> => {
      if (!storeSlug || cartItems.length === 0) return null;

      setValidating(true);
      try {
        const data = await api.post<ValidationResult>(
          `/storefront/${storeSlug}/checkout/calculate`,
          { items: cartItems, shipping_method_id: shippingMethodId, discount_code: discountCode },
        );
        setResult(data);
        return data;
      } catch (e) {
        console.error('Checkout validation error:', e);
        return null;
      } finally {
        setValidating(false);
      }
    },
    [storeSlug],
  );

  return { validateCart, validating, result };
}
