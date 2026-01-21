-- Add admin delete policies for all store-related tables

-- Shipping methods
CREATE POLICY "Admins can delete shipping methods"
ON public.shipping_methods
FOR DELETE
USING (has_role('admin'::app_role, auth.uid()));

-- Payment methods
CREATE POLICY "Admins can delete payment methods"
ON public.payment_methods
FOR DELETE
USING (has_role('admin'::app_role, auth.uid()));

-- Discount codes
CREATE POLICY "Admins can delete discount codes"
ON public.discount_codes
FOR DELETE
USING (has_role('admin'::app_role, auth.uid()));

-- CMS pages
CREATE POLICY "Admins can delete cms pages"
ON public.cms_pages
FOR DELETE
USING (has_role('admin'::app_role, auth.uid()));

-- Promo banners
CREATE POLICY "Admins can delete promo banners"
ON public.promo_banners
FOR DELETE
USING (has_role('admin'::app_role, auth.uid()));

-- Newsletter subscribers
CREATE POLICY "Admins can delete newsletter subscribers"
ON public.newsletter_subscribers
FOR DELETE
USING (has_role('admin'::app_role, auth.uid()));

-- Customers
CREATE POLICY "Admins can delete customers"
ON public.customers
FOR DELETE
USING (has_role('admin'::app_role, auth.uid()));

-- Store domains
CREATE POLICY "Admins can delete store domains"
ON public.store_domains
FOR DELETE
USING (has_role('admin'::app_role, auth.uid()));

-- AI usage
CREATE POLICY "Admins can delete ai usage"
ON public.ai_usage
FOR DELETE
USING (has_role('admin'::app_role, auth.uid()));

-- Catalog price rules
CREATE POLICY "Admins can delete catalog price rules"
ON public.catalog_price_rules
FOR DELETE
USING (has_role('admin'::app_role, auth.uid()));

-- Product labels
CREATE POLICY "Admins can delete product labels"
ON public.product_labels
FOR DELETE
USING (has_role('admin'::app_role, auth.uid()));

-- Customer segments
CREATE POLICY "Admins can delete customer segments"
ON public.customer_segments
FOR DELETE
USING (has_role('admin'::app_role, auth.uid()));

-- Import history
CREATE POLICY "Admins can delete import history"
ON public.import_history
FOR DELETE
USING (has_role('admin'::app_role, auth.uid()));