-- Ensure admins can delete all store-dependent rows during store deletion

DO $$ BEGIN
  CREATE POLICY "Admins can delete customer addresses"
  ON public.customer_addresses
  FOR DELETE
  USING (has_role('admin'::app_role, auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admins can delete customer segment assignments"
  ON public.customer_segment_assignments
  FOR DELETE
  USING (has_role('admin'::app_role, auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE POLICY "Admins can delete admin notifications"
  ON public.admin_notifications
  FOR DELETE
  USING (has_role('admin'::app_role, auth.uid()));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;