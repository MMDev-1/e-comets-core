import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { isLaravelAuthEnabled, laravelApiJson } from '@/lib/laravelApi';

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
}

interface CheckoutCalculation {
  lineItems: LineItem[];
  subtotal: number;
  shippingAmount: number;
  shippingMethod: ShippingMethodInfo | null;
  discountAmount: number;
  discountInfo: DiscountInfo | null;
  taxAmount: number;
  total: number;
  currency: string;
}

interface ValidateCheckoutResult {
  valid: boolean;
  errors: string[];
  calculation: CheckoutCalculation | null;
}

export function useCheckoutValidation() {
  const [validating, setValidating] = useState(false);
  const [lastValidation, setLastValidation] = useState<ValidateCheckoutResult | null>(null);

  const validateCheckout = useCallback(async (
    storeId: string,
    cartItems: CartItem[],
    options?: {
      shippingMethodId?: string;
      discountCode?: string;
      currency?: string;
    }
  ): Promise<ValidateCheckoutResult> => {
    setValidating(true);

    try {
      if (isLaravelAuthEnabled()) {
        const items = cartItems.map(item => ({
          product_id: item.id,
          variant_id: item.variantId ?? null,
          quantity: item.quantity,
        }));

        const response = await laravelApiJson<{ valid: boolean; errors: string[]; calculation: CheckoutCalculation | null }>(
          `/api/v1/storefront/stores/${storeId}/checkout/calculate`,
          {
            method: 'POST',
            body: JSON.stringify({
              items,
              shipping_method_id: options?.shippingMethodId ?? null,
              discount_code: options?.discountCode ?? null,
              currency: options?.currency || 'USD',
            }),
          },
        );

        const result: ValidateCheckoutResult = {
          valid: response.valid,
          errors: response.errors || [],
          calculation: response.calculation || null,
        };
        setLastValidation(result);
        return result;
      }

      const items = cartItems.map(item => ({
        productId: item.id,
        variantId: item.variantId,
        quantity: item.quantity,
      }));

      const response = await supabase.functions.invoke('calculate-checkout', {
        body: {
          storeId,
          items,
          shippingMethodId: options?.shippingMethodId,
          discountCode: options?.discountCode,
          currency: options?.currency || 'USD',
        },
      });

      if (response.error) {
        const result: ValidateCheckoutResult = {
          valid: false,
          errors: [response.error.message || 'Checkout validation failed'],
          calculation: null,
        };
        setLastValidation(result);
        return result;
      }

      const result: ValidateCheckoutResult = {
        valid: response.data.valid,
        errors: response.data.errors || [],
        calculation: response.data.calculation || null,
      };

      setLastValidation(result);
      return result;
    } catch (error) {
      const result: ValidateCheckoutResult = {
        valid: false,
        errors: [error instanceof Error ? error.message : 'Unknown error'],
        calculation: null,
      };
      setLastValidation(result);
      return result;
    } finally {
      setValidating(false);
    }
  }, []);

  const clearValidation = useCallback(() => {
    setLastValidation(null);
  }, []);

  return {
    validateCheckout,
    validating,
    lastValidation,
    clearValidation,
  };
}
