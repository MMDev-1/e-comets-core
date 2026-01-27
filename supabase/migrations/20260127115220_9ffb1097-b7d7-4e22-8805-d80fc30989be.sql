-- =====================================================
-- SECURITY FIX ROUND 2: Restrict remaining sensitive data
-- =====================================================

-- 1. FIX: Stores table - Create a view for public store data (excludes sensitive fields)
CREATE OR REPLACE VIEW public.stores_public 
WITH (security_invoker=on) AS
SELECT 
  id,
  slug,
  name,
  description,
  logo_url,
  banner_url,
  theme,
  primary_color,
  is_active
FROM stores
WHERE is_active = true;

-- Grant access to the public view
GRANT SELECT ON public.stores_public TO anon, authenticated;

-- 2. FIX: Payment methods - Only show active payment methods to public
DROP POLICY IF EXISTS "Public can view active payment methods" ON payment_methods;

CREATE POLICY "Public can view active payment methods for a store"
ON payment_methods FOR SELECT
USING (
  is_active = true
  AND EXISTS (
    SELECT 1 FROM stores 
    WHERE stores.id = payment_methods.store_id 
    AND stores.is_active = true
  )
);

-- 3. FIX: Abandoned carts INSERT - Require valid store_id
DROP POLICY IF EXISTS "Anyone can create abandoned carts" ON abandoned_carts;

CREATE POLICY "Anyone can create abandoned carts for active stores"
ON abandoned_carts FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM stores 
    WHERE stores.id = abandoned_carts.store_id 
    AND stores.is_active = true
  )
);

-- 4. FIX: Order items INSERT - Link to valid orders only
DROP POLICY IF EXISTS "Anyone can create order items for checkout" ON order_items;

CREATE POLICY "Order items can be created for valid orders"
ON order_items FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM orders 
    WHERE orders.id = order_items.order_id
  )
);

-- 5. FIX: Orders INSERT - Require valid store_id
DROP POLICY IF EXISTS "Anyone can create orders for checkout" ON orders;

CREATE POLICY "Orders can be created for active stores"
ON orders FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM stores 
    WHERE stores.id = orders.store_id 
    AND stores.is_active = true
  )
);

-- 6. FIX: Checkout sessions - Remove old policies and add proper ones
DROP POLICY IF EXISTS "Anyone can create checkout sessions" ON checkout_sessions;
DROP POLICY IF EXISTS "Checkout sessions accessible by store only" ON checkout_sessions;
DROP POLICY IF EXISTS "Allow public checkout sessions" ON checkout_sessions;

CREATE POLICY "Checkout sessions for active stores"
ON checkout_sessions FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM stores 
    WHERE stores.id = checkout_sessions.store_id 
    AND stores.is_active = true
  )
);

CREATE POLICY "Store owners can view checkout sessions"
ON checkout_sessions FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM stores 
    WHERE stores.id = checkout_sessions.store_id 
    AND stores.owner_id = auth.uid()
  )
);

CREATE POLICY "Store owners can update checkout sessions"
ON checkout_sessions FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM stores 
    WHERE stores.id = checkout_sessions.store_id 
    AND stores.owner_id = auth.uid()
  )
);