-- Fix get_plan_limits function search path for security
CREATE OR REPLACE FUNCTION public.get_plan_limits(plan_name subscription_plan)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  CASE plan_name
    WHEN 'starter' THEN RETURN '{"products": 50, "ai_requests": 10}'::jsonb;
    WHEN 'grow' THEN RETURN '{"products": 500, "ai_requests": 100}'::jsonb;
    WHEN 'business' THEN RETURN '{"products": 5000, "ai_requests": 500}'::jsonb;
    WHEN 'enterprise' THEN RETURN '{"products": -1, "ai_requests": -1}'::jsonb;
    ELSE RETURN '{"products": 50, "ai_requests": 10}'::jsonb;
  END CASE;
END;
$$;