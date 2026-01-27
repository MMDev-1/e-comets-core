// Activity logging utilities for audit trail
import { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';

export interface LogEntry {
  actorId?: string | null;
  actorRole?: string;
  storeId?: string | null;
  action: string;
  entityType: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
}

/**
 * Log an activity to the activity_log table
 */
export async function logActivity(
  supabase: SupabaseClient,
  entry: LogEntry
): Promise<void> {
  try {
    await supabase.from('activity_log').insert({
      actor_id: entry.actorId,
      actor_role: entry.actorRole,
      store_id: entry.storeId,
      action: entry.action,
      entity_type: entry.entityType,
      entity_id: entry.entityId,
      metadata: entry.metadata || {},
      ip_address: entry.ipAddress,
      user_agent: entry.userAgent,
    });
  } catch (error) {
    // Don't fail the main operation if logging fails
    console.error('Failed to log activity:', error);
  }
}

/**
 * Extract client info from request headers
 */
export function extractClientInfo(req: Request): { ipAddress?: string; userAgent?: string } {
  return {
    ipAddress: req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 
               req.headers.get('x-real-ip') || 
               undefined,
    userAgent: req.headers.get('user-agent') || undefined,
  };
}

// Predefined action types for consistency
export const Actions = {
  // Auth
  LOGIN: 'login',
  LOGOUT: 'logout',
  SIGNUP: 'signup',
  PASSWORD_RESET: 'password_reset',
  
  // Store
  STORE_CREATED: 'store_created',
  STORE_UPDATED: 'store_updated',
  STORE_DELETED: 'store_deleted',
  
  // Products
  PRODUCT_CREATED: 'product_created',
  PRODUCT_UPDATED: 'product_updated',
  PRODUCT_DELETED: 'product_deleted',
  PRODUCT_IMPORTED: 'product_imported',
  
  // Orders
  ORDER_CREATED: 'order_created',
  ORDER_UPDATED: 'order_updated',
  ORDER_CANCELED: 'order_canceled',
  ORDER_REFUNDED: 'order_refunded',
  ORDER_SHIPPED: 'order_shipped',
  ORDER_DELIVERED: 'order_delivered',
  
  // Customers
  CUSTOMER_CREATED: 'customer_created',
  CUSTOMER_UPDATED: 'customer_updated',
  CUSTOMER_DELETED: 'customer_deleted',
  
  // AI
  AI_GENERATED: 'ai_generated',
  AI_FAILED: 'ai_failed',
  
  // Subscriptions
  SUBSCRIPTION_CREATED: 'subscription_created',
  SUBSCRIPTION_UPGRADED: 'subscription_upgraded',
  SUBSCRIPTION_DOWNGRADED: 'subscription_downgraded',
  SUBSCRIPTION_CANCELED: 'subscription_canceled',
  
  // Settings
  SETTINGS_UPDATED: 'settings_updated',
  DOMAIN_CONNECTED: 'domain_connected',
  DOMAIN_DISCONNECTED: 'domain_disconnected',
  
  // Admin
  ADMIN_LOGIN: 'admin_login',
  ROLE_GRANTED: 'role_granted',
  ROLE_REVOKED: 'role_revoked',
} as const;

export const EntityTypes = {
  USER: 'user',
  STORE: 'store',
  PRODUCT: 'product',
  ORDER: 'order',
  CUSTOMER: 'customer',
  CATEGORY: 'category',
  DISCOUNT: 'discount',
  SUBSCRIPTION: 'subscription',
  DOMAIN: 'domain',
  AI: 'ai',
  ROLE: 'role',
  SETTINGS: 'settings',
} as const;
