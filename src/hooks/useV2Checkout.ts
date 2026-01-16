// V2 Checkout Hook - Handle checkout flow
import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { CartItem } from './useV2Cart';

export interface CheckoutAddress {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface ShippingMethod {
  id: string;
  name: string;
  description?: string;
  price: number;
  estimatedDays: string;
}

export interface CheckoutState {
  step: 'contact' | 'shipping' | 'payment' | 'confirmation';
  shippingAddress: CheckoutAddress | null;
  billingAddress: CheckoutAddress | null;
  useSameForBilling: boolean;
  shippingMethod: ShippingMethod | null;
  paymentMethod: string | null;
  orderNotes?: string;
}

interface UseV2CheckoutOptions {
  storeId: string;
  cartItems: CartItem[];
  subtotal: number;
  discountAmount: number;
  discountCode: string | null;
}

interface UseV2CheckoutReturn {
  state: CheckoutState;
  shippingMethods: ShippingMethod[];
  isLoading: boolean;
  error: string | null;
  setShippingAddress: (address: CheckoutAddress) => void;
  setBillingAddress: (address: CheckoutAddress) => void;
  setUseSameForBilling: (value: boolean) => void;
  setShippingMethod: (method: ShippingMethod) => void;
  setPaymentMethod: (method: string) => void;
  setOrderNotes: (notes: string) => void;
  goToStep: (step: CheckoutState['step']) => void;
  placeOrder: () => Promise<{ success: boolean; orderId?: string; error?: string }>;
  fetchShippingMethods: () => Promise<void>;
}

export function useV2Checkout({
  storeId,
  cartItems,
  subtotal,
  discountAmount,
  discountCode,
}: UseV2CheckoutOptions): UseV2CheckoutReturn {
  const [state, setState] = useState<CheckoutState>({
    step: 'contact',
    shippingAddress: null,
    billingAddress: null,
    useSameForBilling: true,
    shippingMethod: null,
    paymentMethod: null,
    orderNotes: undefined,
  });

  const [shippingMethods, setShippingMethods] = useState<ShippingMethod[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchShippingMethods = useCallback(async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('shipping_methods')
        .select('*')
        .eq('store_id', storeId)
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (fetchError) throw fetchError;

      setShippingMethods((data || []).map((m) => ({
        id: m.id,
        name: m.name,
        description: m.description || undefined,
        price: m.price || 0,
        estimatedDays: m.estimated_days_min && m.estimated_days_max
          ? `${m.estimated_days_min}-${m.estimated_days_max} days`
          : 'Standard',
      })));
    } catch (err) {
      console.error('Error fetching shipping methods:', err);
    }
  }, [storeId]);

  const setShippingAddress = useCallback((address: CheckoutAddress) => {
    setState((prev) => ({ ...prev, shippingAddress: address }));
  }, []);

  const setBillingAddress = useCallback((address: CheckoutAddress) => {
    setState((prev) => ({ ...prev, billingAddress: address }));
  }, []);

  const setUseSameForBilling = useCallback((value: boolean) => {
    setState((prev) => ({ ...prev, useSameForBilling: value }));
  }, []);

  const setShippingMethod = useCallback((method: ShippingMethod) => {
    setState((prev) => ({ ...prev, shippingMethod: method }));
  }, []);

  const setPaymentMethod = useCallback((method: string) => {
    setState((prev) => ({ ...prev, paymentMethod: method }));
  }, []);

  const setOrderNotes = useCallback((notes: string) => {
    setState((prev) => ({ ...prev, orderNotes: notes }));
  }, []);

  const goToStep = useCallback((step: CheckoutState['step']) => {
    setState((prev) => ({ ...prev, step }));
  }, []);

  const placeOrder = useCallback(async () => {
    if (!state.shippingAddress || !state.shippingMethod) {
      return { success: false, error: 'Missing shipping information' };
    }

    setIsLoading(true);
    setError(null);

    try {
      const billingAddr = state.useSameForBilling 
        ? state.shippingAddress 
        : state.billingAddress;

      const shippingAmount = state.shippingMethod.price;
      const total = subtotal - discountAmount + shippingAmount;

      // Generate order number
      const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}`;

      // Create order
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert([{
          store_id: storeId,
          order_number: orderNumber,
          status: 'pending',
          subtotal,
          discount_amount: discountAmount,
          shipping_amount: shippingAmount,
          total,
          shipping_address: JSON.parse(JSON.stringify(state.shippingAddress)),
          billing_address: JSON.parse(JSON.stringify(billingAddr)),
          shipping_method_id: state.shippingMethod.id,
          payment_method: state.paymentMethod,
          notes: state.orderNotes,
        }])
        .select()
        .single();

      if (orderError) throw orderError;

      // Create order items
      const orderItems = cartItems.map((item) => ({
        order_id: order.id,
        product_id: item.productId,
        variant_id: item.variantId || null,
        name: item.name,
        sku: item.sku || null,
        quantity: item.quantity,
        unit_price: item.price,
        total: item.price * item.quantity,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;

      // Create initial order status history
      await supabase
        .from('order_status_history')
        .insert([{
          order_id: order.id,
          status: 'pending',
          notes: 'Order placed',
        }]);

      setState((prev) => ({ ...prev, step: 'confirmation' }));

      return { success: true, orderId: order.id };

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to place order';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  }, [state, storeId, cartItems, subtotal, discountAmount]);

  return {
    state,
    shippingMethods,
    isLoading,
    error,
    setShippingAddress,
    setBillingAddress,
    setUseSameForBilling,
    setShippingMethod,
    setPaymentMethod,
    setOrderNotes,
    goToStep,
    placeOrder,
    fetchShippingMethods,
  };
}
