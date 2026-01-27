-- =====================================================
-- CRITICAL SECURITY FIX: Restrict access to sensitive data
-- =====================================================

-- 1. FIX: Orders table - Remove overly permissive policy
DROP POLICY IF EXISTS "Anyone can view orders by order_number" ON orders;

-- Create proper policy: Only store owners and the customer can view orders
CREATE POLICY "Store owners can view their orders"
ON orders FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM stores 
    WHERE stores.id = orders.store_id 
    AND stores.owner_id = auth.uid()
  )
  OR 
  EXISTS (
    SELECT 1 FROM customers 
    WHERE customers.id = orders.customer_id 
    AND customers.user_id = auth.uid()
  )
);

-- 2. FIX: Order items - Remove public access
DROP POLICY IF EXISTS "Anyone can view order items" ON order_items;

-- Create proper policy: Only accessible through order access
CREATE POLICY "Users can view order items for accessible orders"
ON order_items FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM orders
    WHERE orders.id = order_items.order_id
    AND (
      EXISTS (
        SELECT 1 FROM stores 
        WHERE stores.id = orders.store_id 
        AND stores.owner_id = auth.uid()
      )
      OR 
      EXISTS (
        SELECT 1 FROM customers 
        WHERE customers.id = orders.customer_id 
        AND customers.user_id = auth.uid()
      )
    )
  )
);

-- 3. FIX: Customer data - Block anonymous access
CREATE POLICY "Deny anon access to customers"
ON customers FOR SELECT TO anon
USING (false);

-- 4. FIX: Customer addresses - Block anonymous access
CREATE POLICY "Deny anon access to customer_addresses"
ON customer_addresses FOR SELECT TO anon
USING (false);

-- 5. FIX: Abandoned carts - Block anonymous read access
CREATE POLICY "Deny anon read to abandoned_carts"
ON abandoned_carts FOR SELECT TO anon
USING (false);

-- 6. FIX: Checkout sessions - Restrict to session owner
DROP POLICY IF EXISTS "Allow public checkout sessions" ON checkout_sessions;

CREATE POLICY "Checkout sessions accessible by store only"
ON checkout_sessions FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM stores 
    WHERE stores.id = checkout_sessions.store_id 
    AND stores.owner_id = auth.uid()
  )
);

-- Allow inserts for checkout (needed for guest checkout)
CREATE POLICY "Anyone can create checkout sessions"
ON checkout_sessions FOR INSERT
WITH CHECK (true);

-- 7. FIX: Newsletter subscribers - Block anonymous read
CREATE POLICY "Deny anon read to newsletter_subscribers"
ON newsletter_subscribers FOR SELECT TO anon
USING (false);