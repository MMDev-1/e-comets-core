'use client';

// Secure Checkout Hook — delegates atomic order creation to Laravel CheckoutService
import { useState, useCallback, useRef } from 'react';
import { api } from '@/lib/api';

interface CartItem {
  id: string;
  variantId?: string;
  name: string;
  price: number;
  quantity: number;
}

interface OrderData {
  subtotal: number;
  total: number;
  shippingAmount: number;
  discountAmount: number;
  taxAmount: number;
  paymentMethod: string;
  shippingMethodId?: string;
  notes?: string;
  shippingAddress: Record<string, unknown>;
  discountCode?: string;
}

interface CustomerInfo {
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

interface CreateOrderResult {
  success: boolean;
  orderId?: string;
  orderNumber?: string;
  duplicate?: boolean;
  errors?: string[];
  error?: string;
}

export function useSecureCheckout(storeSlug: string | null) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Idempotency key — generated once per checkout session
  const sessionKeyRef = useRef<string>(
    `checkout_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  );

  const createOrder = useCallback(
    async (
      cartItems: CartItem[],
      orderData: OrderData,
      customerInfo: CustomerInfo,
    ): Promise<CreateOrderResult> => {
      if (!storeSlug) return { success: false, error: 'No store' };
      if (submitting) return { success: false, error: 'Already submitting' };

      setSubmitting(true);
      setError(null);

      try {
        const result = await api.post<CreateOrderResult>(
          `/storefront/${storeSlug}/checkout/create`,
          {
            session_key: sessionKeyRef.current,
            items: cartItems,
            customer: customerInfo,
            ...orderData,
          },
        );
        return result;
      } catch (e) {
        const msg = (e as Error).message ?? 'Order creation failed';
        setError(msg);
        return { success: false, error: msg };
      } finally {
        setSubmitting(false);
      }
    },
    [storeSlug, submitting],
  );

  const calculateOrder = useCallback(
    async (cartItems: CartItem[], discountCode?: string, shippingMethodId?: string) => {
      if (!storeSlug) return null;
      try {
        return await api.post(`/storefront/${storeSlug}/checkout/calculate`, {
          items: cartItems,
          discount_code: discountCode,
          shipping_method_id: shippingMethodId,
        });
      } catch { return null; }
    },
    [storeSlug],
  );

  return { createOrder, calculateOrder, submitting, error };
}
