-- Phase 3: Explicit anon denial RLS policies for sensitive tables
-- This prevents any accidental anonymous access to admin-only data

-- AI Contexts - store-level AI settings
CREATE POLICY "Deny anon access to ai_contexts"
ON public.ai_contexts
FOR ALL
TO anon
USING (false);

-- AI Execution Log - sensitive usage data
CREATE POLICY "Deny anon access to ai_execution_log"
ON public.ai_execution_log
FOR ALL
TO anon
USING (false);

-- AI Prompt Templates - admin-managed
CREATE POLICY "Deny anon access to ai_prompt_templates"
ON public.ai_prompt_templates
FOR ALL
TO anon
USING (false);

-- AI Output Validators - admin-managed
CREATE POLICY "Deny anon access to ai_output_validators"
ON public.ai_output_validators
FOR ALL
TO anon
USING (false);

-- AI Usage - billing-sensitive
CREATE POLICY "Deny anon access to ai_usage"
ON public.ai_usage
FOR ALL
TO anon
USING (false);

-- Feature Flags - platform config
CREATE POLICY "Deny anon access to feature_flags"
ON public.feature_flags
FOR ALL
TO anon
USING (false);

-- User Roles - security-critical
CREATE POLICY "Deny anon access to user_roles"
ON public.user_roles
FOR ALL
TO anon
USING (false);

-- Webhook Idempotency - internal only
CREATE POLICY "Deny anon access to webhook_idempotency"
ON public.webhook_idempotency
FOR ALL
TO anon
USING (false);

-- Activity Log - audit data
CREATE POLICY "Deny anon access to activity_log"
ON public.activity_log
FOR ALL
TO anon
USING (false);

-- Profiles - user data
CREATE POLICY "Deny anon access to profiles"
ON public.profiles
FOR ALL
TO anon
USING (false);

-- Import History - store operations
CREATE POLICY "Deny anon access to import_history"
ON public.import_history
FOR ALL
TO anon
USING (false);

-- Inventory Movements - operational data
CREATE POLICY "Deny anon access to inventory_movements"
ON public.inventory_movements
FOR ALL
TO anon
USING (false);

-- Customer Segments - marketing data
CREATE POLICY "Deny anon access to customer_segments"
ON public.customer_segments
FOR ALL
TO anon
USING (false);

-- Customer Segment Assignments
CREATE POLICY "Deny anon access to customer_segment_assignments"
ON public.customer_segment_assignments
FOR ALL
TO anon
USING (false);

-- Customer Activities - CRM data
CREATE POLICY "Deny anon access to customer_activities"
ON public.customer_activities
FOR ALL
TO anon
USING (false);

-- Catalog Price Rules - pricing strategy
CREATE POLICY "Deny anon access to catalog_price_rules"
ON public.catalog_price_rules
FOR ALL
TO anon
USING (false);

-- Shipping Labels - operational
CREATE POLICY "Deny anon access to shipping_labels"
ON public.shipping_labels
FOR ALL
TO anon
USING (false);

-- Admin Notifications - internal
CREATE POLICY "Deny anon access to admin_notifications"
ON public.admin_notifications
FOR ALL
TO anon
USING (false);

-- Support Messages - private communications
CREATE POLICY "Deny anon access to support_messages"
ON public.support_messages
FOR ALL
TO anon
USING (false);

-- Support FAQ
CREATE POLICY "Deny anon access to support_faq"
ON public.support_faq
FOR ALL
TO anon
USING (false);

-- Subscription Invoices - billing data
CREATE POLICY "Deny anon access to subscription_invoices"
ON public.subscription_invoices
FOR ALL
TO anon
USING (false);

-- Subscription Settings
CREATE POLICY "Deny anon access to subscription_settings"
ON public.subscription_settings
FOR ALL
TO anon
USING (false);

-- Wishlists - user data
CREATE POLICY "Deny anon access to wishlists"
ON public.wishlists
FOR ALL
TO anon
USING (false);

-- Store Domains - configuration
CREATE POLICY "Deny anon access to store_domains"
ON public.store_domains
FOR ALL
TO anon
USING (false);

-- User Store Access - permissions
CREATE POLICY "Deny anon access to user_store_access"
ON public.user_store_access
FOR ALL
TO anon
USING (false);

-- Theme Marketplace - may need read access later but secure by default
CREATE POLICY "Deny anon access to theme_marketplace"
ON public.theme_marketplace
FOR ALL
TO anon
USING (false);

-- Theme Reviews
CREATE POLICY "Deny anon access to theme_reviews"
ON public.theme_reviews
FOR ALL
TO anon
USING (false);

-- Theme Versions
CREATE POLICY "Deny anon access to theme_versions"
ON public.theme_versions
FOR ALL
TO anon
USING (false);

-- Create function to help with activity logging
CREATE OR REPLACE FUNCTION public.log_activity(
  p_store_id UUID,
  p_entity_type TEXT,
  p_entity_id UUID,
  p_action TEXT,
  p_actor_id UUID DEFAULT NULL,
  p_actor_role TEXT DEFAULT NULL,
  p_metadata JSONB DEFAULT NULL
) RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_log_id UUID;
BEGIN
  INSERT INTO activity_log (
    store_id,
    entity_type,
    entity_id,
    action,
    actor_id,
    actor_role,
    metadata
  ) VALUES (
    p_store_id,
    p_entity_type,
    p_entity_id,
    p_action,
    p_actor_id,
    p_actor_role,
    p_metadata
  ) RETURNING id INTO v_log_id;
  
  RETURN v_log_id;
END;
$$;

-- Grant execute to authenticated users
GRANT EXECUTE ON FUNCTION public.log_activity TO authenticated;

-- Create helper function to increment AI usage atomically
CREATE OR REPLACE FUNCTION public.increment_ai_usage(
  p_store_id UUID,
  p_month_year TEXT
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO ai_usage (store_id, month_year, requests_used)
  VALUES (p_store_id, p_month_year, 1)
  ON CONFLICT (store_id, month_year)
  DO UPDATE SET 
    requests_used = ai_usage.requests_used + 1,
    updated_at = now();
END;
$$;

-- Grant execute to service role only (called from edge functions)
GRANT EXECUTE ON FUNCTION public.increment_ai_usage TO service_role;