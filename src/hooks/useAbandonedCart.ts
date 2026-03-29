import { useCallback, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { isLaravelAuthEnabled, laravelApiFetch, getApiBaseUrl } from '@/lib/laravelApi';
import { useCart } from './useCart';

interface UseAbandonedCartProps {
  storeId: string | undefined;
  storeSlug: string;
  customerEmail?: string;
  customerName?: string;
  currency?: string;
}

// Generate a simple session ID for tracking
const getSessionId = () => {
  let sessionId = sessionStorage.getItem('cart_session_id');
  if (!sessionId) {
    sessionId = `sess_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    sessionStorage.setItem('cart_session_id', sessionId);
  }
  return sessionId;
};

export function useAbandonedCart({ 
  storeId, 
  storeSlug, 
  customerEmail, 
  customerName,
  currency = 'USD'
}: UseAbandonedCartProps) {
  const { cartItems, cartTotal } = useCart();
  const abandonedCartIdRef = useRef<string | null>(null);
  const lastSyncRef = useRef<number>(0);
  
  // Debounced sync to avoid too many DB calls
  const syncCart = useCallback(async () => {
    if (!storeId || cartItems.length === 0 || !customerEmail) return;

    // Debounce: only sync every 5 seconds
    const now = Date.now();
    if (now - lastSyncRef.current < 5000) return;
    lastSyncRef.current = now;

    const sessionId = getSessionId();

    if (isLaravelAuthEnabled()) {
      try {
        await laravelApiFetch(`/api/v1/storefront/stores/${storeId}/abandoned-carts`, {
          method: 'POST',
          body: JSON.stringify({
            customer_email: customerEmail,
            customer_name: customerName || null,
            cart_items: cartItems.map(item => ({
              id: item.id,
              name: item.name,
              price: item.price,
              quantity: item.quantity,
              image: item.image,
            })),
            cart_total: cartTotal,
            currency,
            session_id: sessionId,
          }),
        });
      } catch {
        // non-blocking
      }
      return;
    }

    try {
      // Check if we already have an abandoned cart for this session
      const { data: existingCart } = await supabase
        .from('abandoned_carts')
        .select('id')
        .eq('store_id', storeId)
        .eq('session_id', sessionId)
        .eq('is_active', true)
        .is('recovered_at', null)
        .maybeSingle();

      const cartData = {
        store_id: storeId,
        customer_email: customerEmail,
        customer_name: customerName || null,
        cart_items: cartItems.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
        })),
        cart_total: cartTotal,
        currency,
        session_id: sessionId,
        updated_at: new Date().toISOString(),
      };

      if (existingCart) {
        await supabase
          .from('abandoned_carts')
          .update(cartData)
          .eq('id', existingCart.id);
        abandonedCartIdRef.current = existingCart.id;
      } else {
        const { data: newCart } = await supabase
          .from('abandoned_carts')
          .insert(cartData)
          .select('id')
          .single();

        if (newCart) {
          abandonedCartIdRef.current = newCart.id;
        }
      }
    } catch (error) {
      console.error('Error syncing abandoned cart:', error);
    }
  }, [storeId, cartItems, cartTotal, customerEmail, customerName, currency]);

  // Mark cart as recovered when order is placed
  // In Laravel mode the server handles this via PlaceOrderAction - just a no-op here
  const markAsRecovered = useCallback(async (_orderId?: string) => {
    if (isLaravelAuthEnabled()) return;

    const sessionId = getSessionId();

    try {
      await supabase
        .from('abandoned_carts')
        .update({
          recovered_at: new Date().toISOString(),
          is_active: false,
          order_id: _orderId || null,
        })
        .eq('store_id', storeId)
        .eq('session_id', sessionId)
        .is('recovered_at', null);
    } catch (error) {
      console.error('Error marking cart as recovered:', error);
    }
  }, [storeId]);

  // Sync cart when items change (with email)
  useEffect(() => {
    if (customerEmail && cartItems.length > 0) {
      syncCart();
    }
  }, [cartItems, customerEmail, syncCart]);

  // Sync on page visibility change (when user leaves/returns)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden' && customerEmail) {
        syncCart();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [syncCart, customerEmail]);

  // Sync before page unload
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (customerEmail && cartItems.length > 0) {
        const sessionId = getSessionId();
        if (isLaravelAuthEnabled()) {
          const base = getApiBaseUrl();
          if (base) {
            navigator.sendBeacon?.(
              `${base}/api/v1/storefront/stores/${storeId}/abandoned-carts`,
              JSON.stringify({
                customer_email: customerEmail,
                customer_name: customerName || null,
                cart_items: cartItems,
                cart_total: cartTotal,
                currency,
                session_id: sessionId,
              }),
            );
          }
        } else {
          navigator.sendBeacon?.(
            `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/abandoned_carts?store_id=eq.${storeId}&session_id=eq.${sessionId}`,
            JSON.stringify({
              cart_items: cartItems,
              cart_total: cartTotal,
              updated_at: new Date().toISOString(),
            }),
          );
        }
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [storeId, cartItems, cartTotal, customerEmail]);

  return {
    syncCart,
    markAsRecovered,
  };
}
