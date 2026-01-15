import { useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useStore } from '@/hooks/useStore';

type WebhookEvent = 
  | 'order.created' 
  | 'order.updated' 
  | 'order.shipped' 
  | 'order.delivered' 
  | 'order.canceled'
  | 'product.created'
  | 'product.updated'
  | 'product.deleted'
  | 'customer.created'
  | 'payment.received'
  | 'inventory.low';

interface WebhookPayload {
  event: WebhookEvent;
  storeId: string;
  data: Record<string, unknown>;
}

async function dispatchWebhook(payload: WebhookPayload) {
  try {
    console.log('Dispatching webhook:', payload.event);
    
    const { data, error } = await supabase.functions.invoke('dispatch-webhook', {
      body: payload,
    });

    if (error) {
      console.error('Webhook dispatch error:', error);
      return { success: false, error };
    }

    console.log('Webhook dispatch result:', data);
    return { success: true, data };
  } catch (error) {
    console.error('Failed to dispatch webhook:', error);
    return { success: false, error };
  }
}

export function useWebhookDispatcher() {
  const { store } = useStore();
  const storeIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (store?.id) {
      storeIdRef.current = store.id;
    }
  }, [store?.id]);

  useEffect(() => {
    if (!store?.id) return;

    console.log('Setting up real-time webhook listeners for store:', store.id);

    // Listen for order changes
    const ordersChannel = supabase
      .channel('webhook-orders')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'orders',
          filter: `store_id=eq.${store.id}`,
        },
        async (payload) => {
          console.log('New order detected:', payload.new);
          const order = payload.new as { id: string; order_number: string; total: number; status: string };
          
          await dispatchWebhook({
            event: 'order.created',
            storeId: store.id,
            data: {
              order_id: order.id,
              order_number: order.order_number,
              total: order.total,
              status: order.status,
            },
          });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `store_id=eq.${store.id}`,
        },
        async (payload) => {
          const oldOrder = payload.old as { status?: string };
          const newOrder = payload.new as { id: string; order_number: string; total: number; status: string };
          
          console.log('Order updated:', newOrder.order_number, 'Status:', oldOrder.status, '->', newOrder.status);

          // Determine specific event based on status change
          let event: WebhookEvent = 'order.updated';
          
          if (newOrder.status === 'shipped' && oldOrder.status !== 'shipped') {
            event = 'order.shipped';
          } else if (newOrder.status === 'delivered' && oldOrder.status !== 'delivered') {
            event = 'order.delivered';
          } else if (newOrder.status === 'canceled' && oldOrder.status !== 'canceled') {
            event = 'order.canceled';
          }

          await dispatchWebhook({
            event,
            storeId: store.id,
            data: {
              order_id: newOrder.id,
              order_number: newOrder.order_number,
              total: newOrder.total,
              status: newOrder.status,
              previous_status: oldOrder.status,
            },
          });
        }
      )
      .subscribe();

    // Listen for product changes
    const productsChannel = supabase
      .channel('webhook-products')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'products',
          filter: `store_id=eq.${store.id}`,
        },
        async (payload) => {
          const product = payload.new as { id: string; name: string; price: number; sku?: string };
          console.log('New product created:', product.name);
          
          await dispatchWebhook({
            event: 'product.created',
            storeId: store.id,
            data: {
              product_id: product.id,
              name: product.name,
              price: product.price,
              sku: product.sku,
            },
          });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'products',
          filter: `store_id=eq.${store.id}`,
        },
        async (payload) => {
          const product = payload.new as { id: string; name: string; price: number; sku?: string; quantity?: number };
          console.log('Product updated:', product.name);
          
          await dispatchWebhook({
            event: 'product.updated',
            storeId: store.id,
            data: {
              product_id: product.id,
              name: product.name,
              price: product.price,
              sku: product.sku,
              quantity: product.quantity,
            },
          });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'products',
          filter: `store_id=eq.${store.id}`,
        },
        async (payload) => {
          const product = payload.old as { id: string; name?: string };
          console.log('Product deleted:', product.id);
          
          await dispatchWebhook({
            event: 'product.deleted',
            storeId: store.id,
            data: {
              product_id: product.id,
              name: product.name,
            },
          });
        }
      )
      .subscribe();

    // Listen for customer signups
    const customersChannel = supabase
      .channel('webhook-customers')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'customers',
          filter: `store_id=eq.${store.id}`,
        },
        async (payload) => {
          const customer = payload.new as { id: string; email: string; first_name?: string; last_name?: string };
          console.log('New customer:', customer.email);
          
          await dispatchWebhook({
            event: 'customer.created',
            storeId: store.id,
            data: {
              customer_id: customer.id,
              email: customer.email,
              first_name: customer.first_name,
              last_name: customer.last_name,
            },
          });
        }
      )
      .subscribe();

    // Listen for inventory movements (low stock)
    const inventoryChannel = supabase
      .channel('webhook-inventory')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'inventory_movements',
          filter: `store_id=eq.${store.id}`,
        },
        async (payload) => {
          const movement = payload.new as { 
            id: string; 
            item_name: string; 
            quantity_after: number;
            movement_type: string;
          };
          
          // Check if stock is low (below 10)
          if (movement.quantity_after < 10 && movement.movement_type === 'out') {
            console.log('Low stock alert:', movement.item_name);
            
            await dispatchWebhook({
              event: 'inventory.low',
              storeId: store.id,
              data: {
                item_name: movement.item_name,
                quantity_remaining: movement.quantity_after,
              },
            });
          }
        }
      )
      .subscribe();

    // Cleanup
    return () => {
      console.log('Cleaning up webhook listeners');
      supabase.removeChannel(ordersChannel);
      supabase.removeChannel(productsChannel);
      supabase.removeChannel(customersChannel);
      supabase.removeChannel(inventoryChannel);
    };
  }, [store?.id]);

  // Return manual dispatch function for use in components
  return {
    dispatchWebhook: (event: WebhookEvent, data: Record<string, unknown>) => {
      if (!storeIdRef.current) return Promise.resolve({ success: false, error: 'No store' });
      return dispatchWebhook({ event, storeId: storeIdRef.current, data });
    },
  };
}
