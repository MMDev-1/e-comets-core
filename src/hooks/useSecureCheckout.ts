// Secure Checkout Hook - Uses atomic database function for order creation
// Prevents: duplicate orders, overselling, discount over-redemption
import { useState, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';
import { isLaravelAuthEnabled, laravelApiJson, formatLaravelError } from '@/lib/laravelApi';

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

interface CustomerData {
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
}

interface CreateOrderResult {
  success: boolean;
  orderId?: string;
  duplicate?: boolean;
  errors?: string[];
  error?: string;
}

export function useSecureCheckout(storeId: string | null) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Session key for idempotency - generated once per checkout session
  const sessionKeyRef = useRef<string | null>(null);
  
  const getSessionKey = useCallback(() => {
    if (!sessionKeyRef.current) {
      // Generate unique session key: timestamp + random + cart fingerprint
      const timestamp = Date.now().toString(36);
      const random = Math.random().toString(36).substring(2, 10);
      const browserFingerprint = navigator.userAgent.slice(0, 20).replace(/\W/g, '');
      sessionKeyRef.current = `${timestamp}-${random}-${browserFingerprint}`;
    }
    return sessionKeyRef.current;
  }, []);

  const resetSession = useCallback(() => {
    sessionKeyRef.current = null;
  }, []);

  const createOrder = useCallback(async (
    cartItems: CartItem[],
    orderData: OrderData,
    customer?: CustomerData,
  ): Promise<CreateOrderResult> => {
    if (!storeId) {
      return { success: false, error: 'Store not loaded' };
    }

    if (submitting) {
      return { success: false, error: 'Order is being processed. Please wait.' };
    }

    setSubmitting(true);
    setError(null);

    try {
      const sessionKey = getSessionKey();

      if (isLaravelAuthEnabled()) {
        try {
          const items = cartItems.map(item => ({
            product_id: item.id,
            variant_id: item.variantId ?? null,
            quantity: item.quantity,
          }));

          const res = await laravelApiJson<{ data: { id: string; order_number: string } }>(
            `/api/v1/storefront/stores/${storeId}/checkout/orders`,
            {
              method: 'POST',
              body: JSON.stringify({
                items,
                customer: {
                  email: customer?.email || `guest_${Date.now()}@guest.local`,
                  first_name: customer?.firstName ?? null,
                  last_name: customer?.lastName ?? null,
                  phone: customer?.phone ?? null,
                },
                shipping_address: orderData.shippingAddress,
                shipping_method_id: orderData.shippingMethodId ?? null,
                discount_code: orderData.discountCode ?? null,
                currency: 'USD',
                notes: orderData.notes ?? null,
                payment_method: orderData.paymentMethod,
                idempotency_key: sessionKey,
              }),
            },
          );

          resetSession();
          return { success: true, orderId: res.data.id };
        } catch (err) {
          const msg = formatLaravelError(err);
          setError(msg);
          return { success: false, error: msg };
        } finally {
          setSubmitting(false);
        }
      }
      
      // Generate collision-resistant order number
      const timestamp = Date.now().toString(36).toUpperCase();
      const random = Math.random().toString(36).substring(2, 6).toUpperCase();
      const orderNumber = `ORD-${timestamp}-${random}`;

      // Prepare items for atomic function
      const items = cartItems.map(item => ({
        product_id: item.id,
        variant_id: item.variantId || null,
        name: item.name,
        quantity: item.quantity,
        unit_price: item.price,
      }));

      // Call atomic database function
      const { data, error: rpcError } = await supabase.rpc('create_order_atomic', {
        p_session_key: sessionKey,
        p_store_id: storeId,
        p_order_number: orderNumber,
        p_subtotal: orderData.subtotal,
        p_total: orderData.total,
        p_shipping_amount: orderData.shippingAmount,
        p_discount_amount: orderData.discountAmount,
        p_tax_amount: orderData.taxAmount,
        p_payment_method: orderData.paymentMethod,
        p_shipping_method_id: orderData.shippingMethodId || null,
        p_notes: orderData.notes || null,
        p_shipping_address: orderData.shippingAddress as Json,
        p_discount_code: orderData.discountCode || null,
        p_items: items as unknown as Json,
      });

      if (rpcError) {
        console.error('Order creation RPC error:', rpcError);
        setError(rpcError.message);
        return { success: false, error: rpcError.message };
      }

      // Parse result - database returns snake_case, convert to camelCase
      const rawResult = data as { success: boolean; order_id?: string; duplicate?: boolean; error?: string; errors?: string[] };

      if (!rawResult.success) {
        const errorMsg = rawResult.error || rawResult.errors?.join(', ') || 'Order creation failed';
        setError(errorMsg);
        return { 
          success: false, 
          error: rawResult.error,
          errors: rawResult.errors,
        };
      }

      // Success - reset session for next order
      resetSession();
      
      return {
        success: true,
        orderId: rawResult.order_id, // Convert from snake_case
        duplicate: rawResult.duplicate,
      };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setSubmitting(false);
    }
  }, [storeId, submitting, getSessionKey, resetSession]);

  return {
    createOrder,
    submitting,
    error,
    resetSession,
  };
}
