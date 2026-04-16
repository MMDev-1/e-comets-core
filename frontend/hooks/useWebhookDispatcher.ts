'use client';

import { useEffect, useRef } from 'react';
import { api } from '@/lib/api';
import { useStore } from '@/hooks/useStore';

type WebhookEvent =
  | 'order.created' | 'order.updated' | 'order.shipped' | 'order.delivered' | 'order.canceled'
  | 'product.created' | 'product.updated' | 'product.deleted'
  | 'customer.created' | 'payment.received' | 'inventory.low';

interface WebhookPayload {
  event: WebhookEvent;
  storeId: string;
  data: Record<string, unknown>;
}

async function dispatchWebhook(payload: WebhookPayload) {
  try {
    await api.post('/dashboard/webhooks/dispatch', payload);
    return { success: true };
  } catch (error) {
    console.error('Webhook dispatch error:', error);
    return { success: false, error };
  }
}

export function useWebhookDispatcher() {
  const { store } = useStore();
  const storeIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (store?.id) storeIdRef.current = store.id;
  }, [store?.id]);

  const dispatch = async (event: WebhookEvent, data: Record<string, unknown>) => {
    const storeId = storeIdRef.current;
    if (!storeId) return { success: false, error: new Error('No store ID') };
    return dispatchWebhook({ event, storeId, data });
  };

  return { dispatch };
}
