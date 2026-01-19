-- Create a helper function to check store ownership
CREATE OR REPLACE FUNCTION public.is_store_owner(_store_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.stores
    WHERE id = _store_id
      AND owner_id = auth.uid()
  )
$$;

-- Products table policies
CREATE POLICY "Store owners can view their products"
ON public.products FOR SELECT
USING (public.is_store_owner(store_id) OR public.has_role('admin'::app_role, auth.uid()));

CREATE POLICY "Store owners can insert products"
ON public.products FOR INSERT
WITH CHECK (public.is_store_owner(store_id));

CREATE POLICY "Store owners can update their products"
ON public.products FOR UPDATE
USING (public.is_store_owner(store_id))
WITH CHECK (public.is_store_owner(store_id));

CREATE POLICY "Store owners can delete their products"
ON public.products FOR DELETE
USING (public.is_store_owner(store_id));

CREATE POLICY "Public can view active products"
ON public.products FOR SELECT
USING (is_active = true);

-- Categories table policies
CREATE POLICY "Store owners can view their categories"
ON public.categories FOR SELECT
USING (public.is_store_owner(store_id) OR public.has_role('admin'::app_role, auth.uid()));

CREATE POLICY "Store owners can insert categories"
ON public.categories FOR INSERT
WITH CHECK (public.is_store_owner(store_id));

CREATE POLICY "Store owners can update their categories"
ON public.categories FOR UPDATE
USING (public.is_store_owner(store_id))
WITH CHECK (public.is_store_owner(store_id));

CREATE POLICY "Store owners can delete their categories"
ON public.categories FOR DELETE
USING (public.is_store_owner(store_id));

CREATE POLICY "Public can view active categories"
ON public.categories FOR SELECT
USING (is_active = true);

-- Product variants table policies
CREATE POLICY "Store owners can manage variants via products"
ON public.product_variants FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.products p
    WHERE p.id = product_variants.product_id
    AND public.is_store_owner(p.store_id)
  )
);

CREATE POLICY "Public can view active variants"
ON public.product_variants FOR SELECT
USING (is_active = true);

-- Product categories junction table
CREATE POLICY "Store owners can manage product categories"
ON public.product_categories FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.products p
    WHERE p.id = product_categories.product_id
    AND public.is_store_owner(p.store_id)
  )
);

CREATE POLICY "Public can view product categories"
ON public.product_categories FOR SELECT
USING (true);