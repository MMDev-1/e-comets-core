-- Add subscription plan column to stores table
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'subscription_plan') THEN
    CREATE TYPE public.subscription_plan AS ENUM ('starter', 'grow', 'business', 'enterprise');
  END IF;
END $$;

ALTER TABLE public.stores 
ADD COLUMN IF NOT EXISTS subscription_plan subscription_plan NOT NULL DEFAULT 'starter';

-- Update trial_ends_at default to 7 days
ALTER TABLE public.stores 
ALTER COLUMN trial_ends_at SET DEFAULT (now() + interval '7 days');

-- Create a function to get plan limits
CREATE OR REPLACE FUNCTION public.get_plan_limits(plan_name subscription_plan)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SET search_path = public
AS $$
BEGIN
  CASE plan_name
    WHEN 'starter' THEN
      RETURN jsonb_build_object(
        'max_stores', 1,
        'max_products', 100,
        'all_themes', false,
        'ai_features', false,
        'custom_domain', false,
        'white_label', false,
        'api_access', false
      );
    WHEN 'grow' THEN
      RETURN jsonb_build_object(
        'max_stores', 3,
        'max_products', -1,
        'all_themes', true,
        'ai_features', true,
        'custom_domain', true,
        'white_label', false,
        'api_access', false
      );
    WHEN 'business' THEN
      RETURN jsonb_build_object(
        'max_stores', 10,
        'max_products', -1,
        'all_themes', true,
        'ai_features', true,
        'custom_domain', true,
        'white_label', true,
        'api_access', true
      );
    WHEN 'enterprise' THEN
      RETURN jsonb_build_object(
        'max_stores', -1,
        'max_products', -1,
        'all_themes', true,
        'ai_features', true,
        'custom_domain', true,
        'white_label', true,
        'api_access', true
      );
    ELSE
      RETURN jsonb_build_object(
        'max_stores', 1,
        'max_products', 100,
        'all_themes', false,
        'ai_features', false,
        'custom_domain', false,
        'white_label', false,
        'api_access', false
      );
  END CASE;
END;
$$;