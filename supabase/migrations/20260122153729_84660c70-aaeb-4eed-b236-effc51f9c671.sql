-- ========================================
-- PHASE 1: SECURITY & DATA INTEGRITY (PART 2)
-- Skip user_roles since it already exists
-- ========================================

-- 1. WEBHOOK IDEMPOTENCY TABLE
CREATE TABLE IF NOT EXISTS public.webhook_idempotency (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key text NOT NULL UNIQUE,
  webhook_type text NOT NULL,
  store_id uuid REFERENCES public.stores(id) ON DELETE CASCADE,
  payload_hash text,
  processed_at timestamp with time zone DEFAULT now(),
  result jsonb,
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on webhook_idempotency
ALTER TABLE public.webhook_idempotency ENABLE ROW LEVEL SECURITY;

-- Only service role can access (edge functions use service role)
DROP POLICY IF EXISTS "Service role only for webhook idempotency" ON public.webhook_idempotency;
CREATE POLICY "Service role only for webhook idempotency"
  ON public.webhook_idempotency FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- Index for fast lookups
CREATE INDEX IF NOT EXISTS idx_webhook_idempotency_key ON public.webhook_idempotency(idempotency_key);
CREATE INDEX IF NOT EXISTS idx_webhook_idempotency_store ON public.webhook_idempotency(store_id);

-- 2. FIX MISSING PUBLIC STOREFRONT POLICIES

-- CMS Pages: Public should see published pages
DROP POLICY IF EXISTS "Public can view published cms pages" ON public.cms_pages;
CREATE POLICY "Public can view published cms pages"
  ON public.cms_pages FOR SELECT
  USING (is_published = true);

-- Promo Banners: Public should see active banners  
DROP POLICY IF EXISTS "Public can view active promo banners" ON public.promo_banners;
CREATE POLICY "Public can view active promo banners"
  ON public.promo_banners FOR SELECT
  USING (is_active = true AND (starts_at IS NULL OR starts_at <= now()) AND (ends_at IS NULL OR ends_at >= now()));

-- Payment Methods: Public should see active payment methods for checkout
DROP POLICY IF EXISTS "Public can view active payment methods" ON public.payment_methods;
CREATE POLICY "Public can view active payment methods"
  ON public.payment_methods FOR SELECT
  USING (is_active = true);

-- Shipping Methods: Public should see active shipping methods for checkout
DROP POLICY IF EXISTS "Public can view active shipping methods" ON public.shipping_methods;
CREATE POLICY "Public can view active shipping methods"
  ON public.shipping_methods FOR SELECT
  USING (is_active = true);

-- Product Labels: Public should see active labels
DROP POLICY IF EXISTS "Public can view active product labels" ON public.product_labels;
CREATE POLICY "Public can view active product labels"
  ON public.product_labels FOR SELECT
  USING (is_active = true);

-- Product Label Assignments: Public should see assignments for visible products
DROP POLICY IF EXISTS "Public can view product label assignments" ON public.product_label_assignments;
CREATE POLICY "Public can view product label assignments"
  ON public.product_label_assignments FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM products p 
    WHERE p.id = product_label_assignments.product_id AND p.is_active = true
  ));

-- Related Products: Public should see relations for active products
DROP POLICY IF EXISTS "Public can view related products" ON public.related_products;
CREATE POLICY "Public can view related products"
  ON public.related_products FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM products p 
    WHERE p.id = related_products.product_id AND p.is_active = true
  ));

-- 3. Discount Codes: Create secure validation function
CREATE OR REPLACE FUNCTION public.validate_discount_code(
  _store_id uuid,
  _code text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  discount_record RECORD;
BEGIN
  SELECT id, discount_type, discount_value, minimum_order
  INTO discount_record
  FROM discount_codes
  WHERE store_id = _store_id
    AND code = _code
    AND is_active = true
    AND (starts_at IS NULL OR starts_at <= now())
    AND (ends_at IS NULL OR ends_at >= now())
    AND (max_uses IS NULL OR used_count < max_uses);
    
  IF discount_record IS NULL THEN
    RETURN jsonb_build_object('valid', false, 'error', 'Invalid or expired code');
  END IF;
  
  RETURN jsonb_build_object(
    'valid', true,
    'discount_type', discount_record.discount_type,
    'discount_value', discount_record.discount_value,
    'minimum_order', discount_record.minimum_order
  );
END;
$$;

-- 4. CUSTOMERS: Allow customers to see their own data
DROP POLICY IF EXISTS "Customers can view own data" ON public.customers;
CREATE POLICY "Customers can view own data"
  ON public.customers FOR SELECT
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Customers can update own data" ON public.customers;
CREATE POLICY "Customers can update own data"
  ON public.customers FOR UPDATE
  USING (user_id = auth.uid());

-- Customer Addresses: Allow customers to manage their own addresses
DROP POLICY IF EXISTS "Customers can view own addresses" ON public.customer_addresses;
CREATE POLICY "Customers can view own addresses"
  ON public.customer_addresses FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM customers c 
    WHERE c.id = customer_addresses.customer_id AND c.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "Customers can create own addresses" ON public.customer_addresses;
CREATE POLICY "Customers can create own addresses"
  ON public.customer_addresses FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM customers c 
    WHERE c.id = customer_addresses.customer_id AND c.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "Customers can update own addresses" ON public.customer_addresses;
CREATE POLICY "Customers can update own addresses"
  ON public.customer_addresses FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM customers c 
    WHERE c.id = customer_addresses.customer_id AND c.user_id = auth.uid()
  ));

DROP POLICY IF EXISTS "Customers can delete own addresses" ON public.customer_addresses;
CREATE POLICY "Customers can delete own addresses"
  ON public.customer_addresses FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM customers c 
    WHERE c.id = customer_addresses.customer_id AND c.user_id = auth.uid()
  ));

-- Orders: Customers should see their own orders
DROP POLICY IF EXISTS "Customers can view own orders" ON public.orders;
CREATE POLICY "Customers can view own orders"
  ON public.orders FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM customers c 
    WHERE c.id = orders.customer_id AND c.user_id = auth.uid()
  ));

-- Order Items: Customers should see items in their orders
DROP POLICY IF EXISTS "Customers can view own order items" ON public.order_items;
CREATE POLICY "Customers can view own order items"
  ON public.order_items FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM orders o
    JOIN customers c ON c.id = o.customer_id
    WHERE o.id = order_items.order_id AND c.user_id = auth.uid()
  ));

-- Order Status History: Customers should see status of their orders
DROP POLICY IF EXISTS "Customers can view own order status history" ON public.order_status_history;
CREATE POLICY "Customers can view own order status history"
  ON public.order_status_history FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM orders o
    JOIN customers c ON c.id = o.customer_id
    WHERE o.id = order_status_history.order_id AND c.user_id = auth.uid()
  ));

-- 5. NEWSLETTER: Allow anonymous subscription
DROP POLICY IF EXISTS "Anyone can subscribe to newsletter" ON public.newsletter_subscribers;
CREATE POLICY "Anyone can subscribe to newsletter"
  ON public.newsletter_subscribers FOR INSERT
  WITH CHECK (true);

-- 6. ACTIVITY LOG TABLE
CREATE TABLE IF NOT EXISTS public.activity_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES auth.users(id),
  actor_role text,
  store_id uuid REFERENCES public.stores(id) ON DELETE CASCADE,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid,
  metadata jsonb DEFAULT '{}'::jsonb,
  ip_address inet,
  user_agent text,
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on activity_log
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;

-- Activity log policies
DROP POLICY IF EXISTS "Store owners can view their activity logs" ON public.activity_log;
CREATE POLICY "Store owners can view their activity logs"
  ON public.activity_log FOR SELECT
  USING (is_store_owner(store_id));

DROP POLICY IF EXISTS "Admins can view all activity logs" ON public.activity_log;
CREATE POLICY "Admins can view all activity logs"
  ON public.activity_log FOR SELECT
  USING (has_role('admin'::app_role, auth.uid()));

DROP POLICY IF EXISTS "Service role can insert activity logs" ON public.activity_log;
CREATE POLICY "Service role can insert activity logs"
  ON public.activity_log FOR INSERT
  WITH CHECK (auth.role() = 'service_role');

DROP POLICY IF EXISTS "Authenticated users can insert activity logs" ON public.activity_log;
CREATE POLICY "Authenticated users can insert activity logs"
  ON public.activity_log FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

-- Indexes for activity log
CREATE INDEX IF NOT EXISTS idx_activity_log_store ON public.activity_log(store_id);
CREATE INDEX IF NOT EXISTS idx_activity_log_actor ON public.activity_log(actor_id);
CREATE INDEX IF NOT EXISTS idx_activity_log_entity ON public.activity_log(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_activity_log_created ON public.activity_log(created_at DESC);