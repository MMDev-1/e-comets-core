-- Add RLS policies for stores table

ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own stores" ON public.stores;
DROP POLICY IF EXISTS "Users can create stores" ON public.stores;
DROP POLICY IF EXISTS "Users can update their own stores" ON public.stores;
DROP POLICY IF EXISTS "Users can delete their own stores" ON public.stores;
DROP POLICY IF EXISTS "Admins can view all stores" ON public.stores;
DROP POLICY IF EXISTS "Public can view active stores" ON public.stores;

-- Merchants can view their own stores
CREATE POLICY "Users can view their own stores"
ON public.stores
FOR SELECT
TO authenticated
USING (auth.uid() = owner_id);

-- Admins can view all stores (for super admin panel)
CREATE POLICY "Admins can view all stores"
ON public.stores
FOR SELECT
TO authenticated
USING (public.has_role('admin', auth.uid()));

-- Public can view active stores (for storefront)
CREATE POLICY "Public can view active stores"
ON public.stores
FOR SELECT
TO anon, authenticated
USING (is_active = true);

-- Non-admin, non-customer users can create stores (become merchants)
CREATE POLICY "Users can create stores"
ON public.stores
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = owner_id
  AND NOT public.has_role('admin', auth.uid())
  AND NOT public.has_role('customer', auth.uid())
);

-- Users can update their own stores
CREATE POLICY "Users can update their own stores"
ON public.stores
FOR UPDATE
TO authenticated
USING (auth.uid() = owner_id)
WITH CHECK (auth.uid() = owner_id);

-- Users can delete their own stores
CREATE POLICY "Users can delete their own stores"
ON public.stores
FOR DELETE
TO authenticated
USING (auth.uid() = owner_id);