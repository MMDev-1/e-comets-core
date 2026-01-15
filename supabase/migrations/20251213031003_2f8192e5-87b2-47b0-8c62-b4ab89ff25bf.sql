-- Allow store owners to create invoices for their own stores
CREATE POLICY "Store owners can create invoices"
ON public.subscription_invoices
FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM stores
  WHERE stores.id = subscription_invoices.store_id
  AND stores.owner_id = auth.uid()
));

-- Allow store owners to update their invoices (for payment reference submission)
CREATE POLICY "Store owners can update their invoices"
ON public.subscription_invoices
FOR UPDATE
USING (EXISTS (
  SELECT 1 FROM stores
  WHERE stores.id = subscription_invoices.store_id
  AND stores.owner_id = auth.uid()
));