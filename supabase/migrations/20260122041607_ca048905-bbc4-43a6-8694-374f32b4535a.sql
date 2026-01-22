-- Allow admins to manage subscription invoices (RLS is enabled)

-- SELECT: admins can view all invoices
CREATE POLICY "Admins can view all subscription invoices"
ON public.subscription_invoices
FOR SELECT
USING (has_role('admin'::app_role, auth.uid()));

-- INSERT: admins can create invoices (manual/admin-created)
CREATE POLICY "Admins can create subscription invoices"
ON public.subscription_invoices
FOR INSERT
WITH CHECK (has_role('admin'::app_role, auth.uid()));

-- UPDATE: admins can update any invoice (approve/reject/mark paid)
CREATE POLICY "Admins can update any subscription invoice"
ON public.subscription_invoices
FOR UPDATE
USING (has_role('admin'::app_role, auth.uid()))
WITH CHECK (has_role('admin'::app_role, auth.uid()));

-- DELETE: admins can delete invoices
CREATE POLICY "Admins can delete any subscription invoice"
ON public.subscription_invoices
FOR DELETE
USING (has_role('admin'::app_role, auth.uid()));
