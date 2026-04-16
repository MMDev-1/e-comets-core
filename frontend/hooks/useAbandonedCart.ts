'use client';

import { useCallback, useEffect, useRef } from 'react';
import { api } from '@/lib/api';
import { useCart } from '@/hooks/useCart';

interface UseAbandonedCartProps {
  storeId: string | undefined;
  storeSlug: string;
  customerEmail?: string;
  customerName?: string;
  currency?: string;
}

const getSessionId = () => {
  if (typeof window === 'undefined') return '';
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
  currency = 'USD',
}: UseAbandonedCartProps) {
  const { cartItems, cartTotal } = useCart();
  const lastSyncRef = useRef<number>(0);

  const syncCart = useCallback(async () => {
    if (!storeId || cartItems.length === 0 || !customerEmail) return;
    const now = Date.now();
    if (now - lastSyncRef.current < 5000) return;
    lastSyncRef.current = now;

    try {
      await api.post(`/storefront/${storeSlug}/abandoned-cart`, {
        session_id: getSessionId(),
        store_id: storeId,
        customer_email: customerEmail,
        customer_name: customerName,
        cart_data: cartItems,
        total_value: cartTotal,
        currency,
      });
    } catch { /* non-critical, ignore */ }
  }, [storeId, storeSlug, cartItems, cartTotal, customerEmail, customerName, currency]);

  useEffect(() => {
    if (cartItems.length > 0 && customerEmail) {
      const timer = setTimeout(syncCart, 5000);
      return () => clearTimeout(timer);
    }
  }, [cartItems, customerEmail, syncCart]);

  const clearAbandonedCart = async () => {
    try {
      await api.delete(`/storefront/${storeSlug}/abandoned-cart/${getSessionId()}`);
    } catch { /* ignore */ }
  };

  return { syncCart, clearAbandonedCart };
}
