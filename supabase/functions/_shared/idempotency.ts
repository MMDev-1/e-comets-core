// Webhook idempotency utilities
import { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';

export interface IdempotencyResult {
  isDuplicate: boolean;
  previousResult?: unknown;
}

/**
 * Check if a webhook has already been processed
 * @param supabase - Supabase client with service role
 * @param idempotencyKey - Unique key for the webhook event
 * @param webhookType - Type of webhook (e.g., 'stripe', 'shopify')
 * @param storeId - Optional store ID
 * @returns Whether the webhook is a duplicate and its previous result
 */
export async function checkIdempotency(
  supabase: SupabaseClient,
  idempotencyKey: string,
  webhookType: string,
  storeId?: string
): Promise<IdempotencyResult> {
  // Try to find existing record
  const { data: existing } = await supabase
    .from('webhook_idempotency')
    .select('result')
    .eq('idempotency_key', idempotencyKey)
    .single();

  if (existing) {
    return {
      isDuplicate: true,
      previousResult: existing.result
    };
  }

  // Insert new record to claim this key
  const { error } = await supabase
    .from('webhook_idempotency')
    .insert({
      idempotency_key: idempotencyKey,
      webhook_type: webhookType,
      store_id: storeId,
    });

  // If insert fails due to conflict, another process claimed it
  if (error && error.code === '23505') {
    const { data: claimed } = await supabase
      .from('webhook_idempotency')
      .select('result')
      .eq('idempotency_key', idempotencyKey)
      .single();

    return {
      isDuplicate: true,
      previousResult: claimed?.result
    };
  }

  return { isDuplicate: false };
}

/**
 * Mark a webhook as processed with its result
 */
export async function markProcessed(
  supabase: SupabaseClient,
  idempotencyKey: string,
  result: unknown
): Promise<void> {
  await supabase
    .from('webhook_idempotency')
    .update({
      result,
      processed_at: new Date().toISOString()
    })
    .eq('idempotency_key', idempotencyKey);
}

/**
 * Generate a hash for payload deduplication
 */
export async function hashPayload(payload: unknown): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(JSON.stringify(payload));
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}
