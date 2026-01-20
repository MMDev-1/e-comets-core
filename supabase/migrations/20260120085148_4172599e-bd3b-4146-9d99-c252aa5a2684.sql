-- Add RLS policies for payment_methods (store owners can manage)
CREATE POLICY "Store owners can view payment methods"
ON public.payment_methods FOR SELECT
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can create payment methods"
ON public.payment_methods FOR INSERT
WITH CHECK (is_store_owner(store_id));

CREATE POLICY "Store owners can update payment methods"
ON public.payment_methods FOR UPDATE
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can delete payment methods"
ON public.payment_methods FOR DELETE
USING (is_store_owner(store_id));

-- Add RLS policies for shipping_methods (store owners can manage)
CREATE POLICY "Store owners can view shipping methods"
ON public.shipping_methods FOR SELECT
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can create shipping methods"
ON public.shipping_methods FOR INSERT
WITH CHECK (is_store_owner(store_id));

CREATE POLICY "Store owners can update shipping methods"
ON public.shipping_methods FOR UPDATE
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can delete shipping methods"
ON public.shipping_methods FOR DELETE
USING (is_store_owner(store_id));

-- Add RLS policies for orders (store owners can manage)
CREATE POLICY "Store owners can view orders"
ON public.orders FOR SELECT
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can create orders"
ON public.orders FOR INSERT
WITH CHECK (is_store_owner(store_id));

CREATE POLICY "Store owners can update orders"
ON public.orders FOR UPDATE
USING (is_store_owner(store_id));

-- Add RLS policies for order_items (via order's store)
CREATE POLICY "Store owners can view order items"
ON public.order_items FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.orders o WHERE o.id = order_id AND is_store_owner(o.store_id)
));

CREATE POLICY "Store owners can create order items"
ON public.order_items FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM public.orders o WHERE o.id = order_id AND is_store_owner(o.store_id)
));

-- Add RLS policies for customers (store owners can manage)
CREATE POLICY "Store owners can view customers"
ON public.customers FOR SELECT
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can create customers"
ON public.customers FOR INSERT
WITH CHECK (is_store_owner(store_id));

CREATE POLICY "Store owners can update customers"
ON public.customers FOR UPDATE
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can delete customers"
ON public.customers FOR DELETE
USING (is_store_owner(store_id));

-- Add RLS policies for discount_codes (store owners can manage)
CREATE POLICY "Store owners can view discount codes"
ON public.discount_codes FOR SELECT
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can create discount codes"
ON public.discount_codes FOR INSERT
WITH CHECK (is_store_owner(store_id));

CREATE POLICY "Store owners can update discount codes"
ON public.discount_codes FOR UPDATE
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can delete discount codes"
ON public.discount_codes FOR DELETE
USING (is_store_owner(store_id));

-- Add RLS policies for cms_pages (store owners can manage)
CREATE POLICY "Store owners can view cms pages"
ON public.cms_pages FOR SELECT
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can create cms pages"
ON public.cms_pages FOR INSERT
WITH CHECK (is_store_owner(store_id));

CREATE POLICY "Store owners can update cms pages"
ON public.cms_pages FOR UPDATE
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can delete cms pages"
ON public.cms_pages FOR DELETE
USING (is_store_owner(store_id));

-- Add RLS policies for promo_banners (store owners can manage)
CREATE POLICY "Store owners can view promo banners"
ON public.promo_banners FOR SELECT
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can create promo banners"
ON public.promo_banners FOR INSERT
WITH CHECK (is_store_owner(store_id));

CREATE POLICY "Store owners can update promo banners"
ON public.promo_banners FOR UPDATE
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can delete promo banners"
ON public.promo_banners FOR DELETE
USING (is_store_owner(store_id));

-- Add RLS policies for newsletter_subscribers (store owners can manage)
CREATE POLICY "Store owners can view newsletter subscribers"
ON public.newsletter_subscribers FOR SELECT
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can create newsletter subscribers"
ON public.newsletter_subscribers FOR INSERT
WITH CHECK (is_store_owner(store_id));

CREATE POLICY "Store owners can update newsletter subscribers"
ON public.newsletter_subscribers FOR UPDATE
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can delete newsletter subscribers"
ON public.newsletter_subscribers FOR DELETE
USING (is_store_owner(store_id));

-- Add RLS policies for catalog_price_rules (store owners can manage)
CREATE POLICY "Store owners can view catalog price rules"
ON public.catalog_price_rules FOR SELECT
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can create catalog price rules"
ON public.catalog_price_rules FOR INSERT
WITH CHECK (is_store_owner(store_id));

CREATE POLICY "Store owners can update catalog price rules"
ON public.catalog_price_rules FOR UPDATE
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can delete catalog price rules"
ON public.catalog_price_rules FOR DELETE
USING (is_store_owner(store_id));

-- Add RLS policies for product_labels (store owners can manage)
CREATE POLICY "Store owners can view product labels"
ON public.product_labels FOR SELECT
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can create product labels"
ON public.product_labels FOR INSERT
WITH CHECK (is_store_owner(store_id));

CREATE POLICY "Store owners can update product labels"
ON public.product_labels FOR UPDATE
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can delete product labels"
ON public.product_labels FOR DELETE
USING (is_store_owner(store_id));

-- Add RLS policies for product_label_assignments (via product's store)
CREATE POLICY "Store owners can view product label assignments"
ON public.product_label_assignments FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.products p WHERE p.id = product_id AND is_store_owner(p.store_id)
));

CREATE POLICY "Store owners can create product label assignments"
ON public.product_label_assignments FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM public.products p WHERE p.id = product_id AND is_store_owner(p.store_id)
));

CREATE POLICY "Store owners can delete product label assignments"
ON public.product_label_assignments FOR DELETE
USING (EXISTS (
  SELECT 1 FROM public.products p WHERE p.id = product_id AND is_store_owner(p.store_id)
));

-- Add RLS policies for inventory_movements (store owners can manage)
CREATE POLICY "Store owners can view inventory movements"
ON public.inventory_movements FOR SELECT
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can create inventory movements"
ON public.inventory_movements FOR INSERT
WITH CHECK (is_store_owner(store_id));

-- Add RLS policies for order_status_history (via order's store)
CREATE POLICY "Store owners can view order status history"
ON public.order_status_history FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.orders o WHERE o.id = order_id AND is_store_owner(o.store_id)
));

CREATE POLICY "Store owners can create order status history"
ON public.order_status_history FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM public.orders o WHERE o.id = order_id AND is_store_owner(o.store_id)
));

-- Add RLS policies for import_history (store owners can manage)
CREATE POLICY "Store owners can view import history"
ON public.import_history FOR SELECT
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can create import history"
ON public.import_history FOR INSERT
WITH CHECK (is_store_owner(store_id));

CREATE POLICY "Store owners can update import history"
ON public.import_history FOR UPDATE
USING (is_store_owner(store_id));

-- Add RLS policies for admin_notifications (store owners can manage)
CREATE POLICY "Store owners can view admin notifications"
ON public.admin_notifications FOR SELECT
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can create admin notifications"
ON public.admin_notifications FOR INSERT
WITH CHECK (is_store_owner(store_id));

CREATE POLICY "Store owners can update admin notifications"
ON public.admin_notifications FOR UPDATE
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can delete admin notifications"
ON public.admin_notifications FOR DELETE
USING (is_store_owner(store_id));

-- Add RLS policies for ai_usage (store owners can manage)
CREATE POLICY "Store owners can view ai usage"
ON public.ai_usage FOR SELECT
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can create ai usage"
ON public.ai_usage FOR INSERT
WITH CHECK (is_store_owner(store_id));

CREATE POLICY "Store owners can update ai usage"
ON public.ai_usage FOR UPDATE
USING (is_store_owner(store_id));

-- Add RLS policies for customer_segments (store owners can manage)
CREATE POLICY "Store owners can view customer segments"
ON public.customer_segments FOR SELECT
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can create customer segments"
ON public.customer_segments FOR INSERT
WITH CHECK (is_store_owner(store_id));

CREATE POLICY "Store owners can update customer segments"
ON public.customer_segments FOR UPDATE
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can delete customer segments"
ON public.customer_segments FOR DELETE
USING (is_store_owner(store_id));

-- Add RLS policies for customer_activities (via customer's store)
CREATE POLICY "Store owners can view customer activities"
ON public.customer_activities FOR SELECT
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can create customer activities"
ON public.customer_activities FOR INSERT
WITH CHECK (is_store_owner(store_id));

-- Add RLS policies for wishlists (store owners can manage)
CREATE POLICY "Store owners can view wishlists"
ON public.wishlists FOR SELECT
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can create wishlists"
ON public.wishlists FOR INSERT
WITH CHECK (is_store_owner(store_id));

CREATE POLICY "Store owners can delete wishlists"
ON public.wishlists FOR DELETE
USING (is_store_owner(store_id));

-- Add RLS policies for theme_versions (store owners can manage)
CREATE POLICY "Store owners can view theme versions"
ON public.theme_versions FOR SELECT
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can create theme versions"
ON public.theme_versions FOR INSERT
WITH CHECK (is_store_owner(store_id));

CREATE POLICY "Store owners can update theme versions"
ON public.theme_versions FOR UPDATE
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can delete theme versions"
ON public.theme_versions FOR DELETE
USING (is_store_owner(store_id));

-- Add RLS policies for related_products (via product's store)
CREATE POLICY "Store owners can view related products"
ON public.related_products FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.products p WHERE p.id = product_id AND is_store_owner(p.store_id)
));

CREATE POLICY "Store owners can create related products"
ON public.related_products FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM public.products p WHERE p.id = product_id AND is_store_owner(p.store_id)
));

CREATE POLICY "Store owners can delete related products"
ON public.related_products FOR DELETE
USING (EXISTS (
  SELECT 1 FROM public.products p WHERE p.id = product_id AND is_store_owner(p.store_id)
));

-- Add RLS policies for shipping_labels (via order's store)
CREATE POLICY "Store owners can view shipping labels"
ON public.shipping_labels FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.orders o WHERE o.id = order_id AND is_store_owner(o.store_id)
));

CREATE POLICY "Store owners can create shipping labels"
ON public.shipping_labels FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM public.orders o WHERE o.id = order_id AND is_store_owner(o.store_id)
));

CREATE POLICY "Store owners can update shipping labels"
ON public.shipping_labels FOR UPDATE
USING (EXISTS (
  SELECT 1 FROM public.orders o WHERE o.id = order_id AND is_store_owner(o.store_id)
));

-- Add RLS policies for store_domains (store owners can manage)
CREATE POLICY "Store owners can view store domains"
ON public.store_domains FOR SELECT
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can create store domains"
ON public.store_domains FOR INSERT
WITH CHECK (is_store_owner(store_id));

CREATE POLICY "Store owners can update store domains"
ON public.store_domains FOR UPDATE
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can delete store domains"
ON public.store_domains FOR DELETE
USING (is_store_owner(store_id));

-- Add RLS policies for subscription_invoices (store owners can manage)
CREATE POLICY "Store owners can view subscription invoices"
ON public.subscription_invoices FOR SELECT
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can create subscription invoices"
ON public.subscription_invoices FOR INSERT
WITH CHECK (is_store_owner(store_id));

CREATE POLICY "Store owners can update subscription invoices"
ON public.subscription_invoices FOR UPDATE
USING (is_store_owner(store_id));

-- Add RLS policies for customer_addresses (via customer's store)
CREATE POLICY "Store owners can view customer addresses"
ON public.customer_addresses FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.customers c WHERE c.id = customer_id AND is_store_owner(c.store_id)
));

CREATE POLICY "Store owners can create customer addresses"
ON public.customer_addresses FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM public.customers c WHERE c.id = customer_id AND is_store_owner(c.store_id)
));

CREATE POLICY "Store owners can update customer addresses"
ON public.customer_addresses FOR UPDATE
USING (EXISTS (
  SELECT 1 FROM public.customers c WHERE c.id = customer_id AND is_store_owner(c.store_id)
));

CREATE POLICY "Store owners can delete customer addresses"
ON public.customer_addresses FOR DELETE
USING (EXISTS (
  SELECT 1 FROM public.customers c WHERE c.id = customer_id AND is_store_owner(c.store_id)
));

-- Add RLS policies for customer_segment_assignments (via customer's store)
CREATE POLICY "Store owners can view customer segment assignments"
ON public.customer_segment_assignments FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.customers c WHERE c.id = customer_id AND is_store_owner(c.store_id)
));

CREATE POLICY "Store owners can create customer segment assignments"
ON public.customer_segment_assignments FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM public.customers c WHERE c.id = customer_id AND is_store_owner(c.store_id)
));

CREATE POLICY "Store owners can delete customer segment assignments"
ON public.customer_segment_assignments FOR DELETE
USING (EXISTS (
  SELECT 1 FROM public.customers c WHERE c.id = customer_id AND is_store_owner(c.store_id)
));

-- Add public SELECT policy for theme_marketplace (anyone can browse)
CREATE POLICY "Anyone can view approved themes"
ON public.theme_marketplace FOR SELECT
USING (is_approved = true);

CREATE POLICY "Store owners can manage their themes"
ON public.theme_marketplace FOR ALL
USING (is_store_owner(author_store_id));

-- Add RLS policies for theme_reviews (store owners can review)
CREATE POLICY "Store owners can view theme reviews"
ON public.theme_reviews FOR SELECT
USING (true);

CREATE POLICY "Store owners can create theme reviews"
ON public.theme_reviews FOR INSERT
WITH CHECK (is_store_owner(store_id));

CREATE POLICY "Store owners can update their reviews"
ON public.theme_reviews FOR UPDATE
USING (is_store_owner(store_id));

CREATE POLICY "Store owners can delete their reviews"
ON public.theme_reviews FOR DELETE
USING (is_store_owner(store_id));

-- Add public SELECT policy for subscription_settings (anyone can read)
CREATE POLICY "Anyone can view subscription settings"
ON public.subscription_settings FOR SELECT
USING (true);

-- Add RLS policies for profiles (users can manage their own)
CREATE POLICY "Users can view their own profile"
ON public.profiles FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own profile"
ON public.profiles FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE
USING (auth.uid() = user_id);