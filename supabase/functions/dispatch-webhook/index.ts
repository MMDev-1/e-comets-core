import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { checkIdempotency, markProcessed, hashPayload } from "../_shared/idempotency.ts";
import { logActivity, Actions, EntityTypes, extractClientInfo } from "../_shared/activity-log.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface WebhookConfig {
  id: string;
  name: string;
  url: string;
  events: string[];
  isActive: boolean;
  secret?: string;
  headers?: Record<string, string>;
  successCount: number;
  failureCount: number;
  lastTriggered?: string;
}

interface WebhookLog {
  id: string;
  webhookId: string;
  event: string;
  status: 'success' | 'failed' | 'pending';
  responseCode?: number;
  timestamp: string;
  payload?: Record<string, unknown>;
  error?: string;
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { event, storeId, data, idempotencyKey: providedKey } = await req.json();

    console.log(`Dispatching webhook for event: ${event}, store: ${storeId}`);

    if (!event || !storeId) {
      return new Response(
        JSON.stringify({ error: 'Missing event or storeId' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Generate or use provided idempotency key
    const payloadHash = await hashPayload({ event, storeId, data });
    const idempotencyKey = providedKey || `webhook_${storeId}_${event}_${payloadHash}`;

    // Check idempotency
    const { isDuplicate, previousResult } = await checkIdempotency(
      supabase,
      idempotencyKey,
      'webhook_dispatch',
      storeId
    );

    if (isDuplicate) {
      console.log(`Duplicate webhook detected, returning cached result: ${idempotencyKey}`);
      return new Response(
        JSON.stringify({ 
          message: 'Duplicate webhook - already processed',
          cached: true,
          result: previousResult 
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get store settings with webhooks
    const { data: store, error: storeError } = await supabase
      .from('stores')
      .select('settings, name')
      .eq('id', storeId)
      .single();

    if (storeError || !store) {
      console.log('Store not found, skipping webhook dispatch:', storeId);
      return new Response(
        JSON.stringify({ message: 'Store not found, skipping dispatch', dispatched: 0 }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const settings = store.settings as { webhooks?: WebhookConfig[]; webhookLogs?: WebhookLog[] } || {};
    const webhooks = settings.webhooks || [];
    const existingLogs = settings.webhookLogs || [];

    // Filter active webhooks that subscribe to this event
    const matchingWebhooks = webhooks.filter(
      (w) => w.isActive && w.events.includes(event)
    );

    console.log(`Found ${matchingWebhooks.length} matching webhooks for event: ${event}`);

    if (matchingWebhooks.length === 0) {
      return new Response(
        JSON.stringify({ message: 'No matching webhooks', dispatched: 0 }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Prepare payload
    const payload = {
      event,
      timestamp: new Date().toISOString(),
      store_id: storeId,
      store_name: store.name,
      data,
    };

    const results: { webhookId: string; success: boolean; error?: string }[] = [];
    const newLogs: WebhookLog[] = [];
    const updatedWebhooks = [...webhooks];

    // Dispatch to each webhook
    for (const webhook of matchingWebhooks) {
      try {
        console.log(`Dispatching to webhook: ${webhook.name} (${webhook.url})`);

        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          ...(webhook.headers || {}),
        };

        // Add signature if secret is configured
        if (webhook.secret) {
          const encoder = new TextEncoder();
          const keyData = encoder.encode(webhook.secret);
          const payloadData = encoder.encode(JSON.stringify(payload));
          
          const key = await crypto.subtle.importKey(
            'raw',
            keyData,
            { name: 'HMAC', hash: 'SHA-256' },
            false,
            ['sign']
          );
          
          const signature = await crypto.subtle.sign('HMAC', key, payloadData);
          const signatureHex = Array.from(new Uint8Array(signature))
            .map(b => b.toString(16).padStart(2, '0'))
            .join('');
          
          headers['X-Webhook-Signature'] = `sha256=${signatureHex}`;
        }

        const response = await fetch(webhook.url, {
          method: 'POST',
          headers,
          body: JSON.stringify(payload),
        });

        const success = response.ok || response.status === 0; // status 0 for no-cors
        
        // Update webhook stats
        const webhookIndex = updatedWebhooks.findIndex(w => w.id === webhook.id);
        if (webhookIndex !== -1) {
          updatedWebhooks[webhookIndex] = {
            ...updatedWebhooks[webhookIndex],
            lastTriggered: new Date().toISOString(),
            successCount: success 
              ? updatedWebhooks[webhookIndex].successCount + 1 
              : updatedWebhooks[webhookIndex].successCount,
            failureCount: success 
              ? updatedWebhooks[webhookIndex].failureCount 
              : updatedWebhooks[webhookIndex].failureCount + 1,
          };
        }

        // Create log entry
        newLogs.push({
          id: crypto.randomUUID(),
          webhookId: webhook.id,
          event,
          status: success ? 'success' : 'failed',
          responseCode: response.status || undefined,
          timestamp: new Date().toISOString(),
          payload,
        });

        results.push({ webhookId: webhook.id, success });
        console.log(`Webhook ${webhook.name}: ${success ? 'success' : 'failed'} (${response.status})`);

      } catch (error) {
        console.error(`Error dispatching to webhook ${webhook.name}:`, error);
        
        // Update failure count
        const webhookIndex = updatedWebhooks.findIndex(w => w.id === webhook.id);
        if (webhookIndex !== -1) {
          updatedWebhooks[webhookIndex] = {
            ...updatedWebhooks[webhookIndex],
            failureCount: updatedWebhooks[webhookIndex].failureCount + 1,
          };
        }

        newLogs.push({
          id: crypto.randomUUID(),
          webhookId: webhook.id,
          event,
          status: 'failed',
          timestamp: new Date().toISOString(),
          error: error instanceof Error ? error.message : 'Unknown error',
        });

        results.push({ 
          webhookId: webhook.id, 
          success: false, 
          error: error instanceof Error ? error.message : 'Unknown error' 
        });
      }
    }

    // Update store settings with new logs and webhook stats
    const allLogs = [...newLogs, ...existingLogs].slice(0, 100); // Keep last 100 logs
    
    await supabase
      .from('stores')
      .update({
        settings: {
          ...settings,
          webhooks: updatedWebhooks,
          webhookLogs: allLogs,
        }
      })
      .eq('id', storeId);

    const successCount = results.filter(r => r.success).length;
    console.log(`Webhook dispatch complete: ${successCount}/${results.length} successful`);

    return new Response(
      JSON.stringify({ 
        message: 'Webhooks dispatched',
        dispatched: results.length,
        successful: successCount,
        results 
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in dispatch-webhook:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Internal error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
