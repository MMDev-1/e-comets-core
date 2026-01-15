-- Add admin policies for subscription_invoices table
CREATE POLICY "Admins can view all invoices"
ON public.subscription_invoices
FOR SELECT
USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update all invoices"
ON public.subscription_invoices
FOR UPDATE
USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete invoices"
ON public.subscription_invoices
FOR DELETE
USING (has_role(auth.uid(), 'admin'));

-- Add admin policies for stores table  
CREATE POLICY "Admins can view all stores"
ON public.stores
FOR SELECT
USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update all stores"
ON public.stores
FOR UPDATE
USING (has_role(auth.uid(), 'admin'));