-- Add admin policies for stores table to allow admin management

-- Allow admins to update any store (for blocking/activating)
CREATE POLICY "Admins can update any store"
ON public.stores
FOR UPDATE
USING (has_role('admin'::app_role, auth.uid()));

-- Allow admins to delete any store
CREATE POLICY "Admins can delete any store"
ON public.stores
FOR DELETE
USING (has_role('admin'::app_role, auth.uid()));

-- Allow admins to view all orders (for analytics and management)
CREATE POLICY "Admins can view all orders"
ON public.orders
FOR SELECT
USING (has_role('admin'::app_role, auth.uid()));

-- Allow admins to delete orders (for store cleanup)
CREATE POLICY "Admins can delete orders"
ON public.orders
FOR DELETE
USING (has_role('admin'::app_role, auth.uid()));

-- Allow admins to view all products
CREATE POLICY "Admins can view all products"
ON public.products
FOR SELECT
USING (has_role('admin'::app_role, auth.uid()));

-- Allow admins to delete products (for store cleanup)
CREATE POLICY "Admins can delete products"
ON public.products
FOR DELETE
USING (has_role('admin'::app_role, auth.uid()));

-- Allow admins to view all categories
CREATE POLICY "Admins can view all categories"
ON public.categories
FOR SELECT
USING (has_role('admin'::app_role, auth.uid()));

-- Allow admins to delete categories (for store cleanup)
CREATE POLICY "Admins can delete categories"
ON public.categories
FOR DELETE
USING (has_role('admin'::app_role, auth.uid()));

-- Allow admins to view all customers
CREATE POLICY "Admins can view all customers"
ON public.customers
FOR SELECT
USING (has_role('admin'::app_role, auth.uid()));

-- Allow admins to view all profiles (for user management)
CREATE POLICY "Admins can view all profiles"
ON public.profiles
FOR SELECT
USING (has_role('admin'::app_role, auth.uid()));