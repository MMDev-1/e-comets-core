-- First check if tables exist, if not create them with proper RLS
-- Check and add RLS policies for system_config
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'system_config') THEN
    -- Drop existing policies
    DROP POLICY IF EXISTS "Admins can manage system config" ON public.system_config;
    DROP POLICY IF EXISTS "Public can read public config" ON public.system_config;
    
    -- Create proper policies
    CREATE POLICY "Admins can manage system config"
    ON public.system_config FOR ALL
    USING (has_role('admin'::app_role, auth.uid()));
    
    CREATE POLICY "Public can read public config"
    ON public.system_config FOR SELECT
    USING (is_public = true);
  END IF;
END $$;

-- Check and add RLS policies for platform_metrics  
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'platform_metrics') THEN
    DROP POLICY IF EXISTS "Admins can manage platform metrics" ON public.platform_metrics;
    
    CREATE POLICY "Admins can manage platform metrics"
    ON public.platform_metrics FOR ALL
    USING (has_role('admin'::app_role, auth.uid()));
  END IF;
END $$;