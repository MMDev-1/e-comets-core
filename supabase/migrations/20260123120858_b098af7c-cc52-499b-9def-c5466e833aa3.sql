-- Allow anyone (including guests) to create orders for storefront checkout
CREATE POLICY "Anyone can create orders for checkout" 
ON public.orders 
FOR INSERT 
WITH CHECK (true);

-- Also allow anyone to insert order items (needed for checkout)
CREATE POLICY "Anyone can create order items for checkout" 
ON public.order_items 
FOR INSERT 
WITH CHECK (true);

-- Allow customers to view their own orders by order_number (for tracking page)
CREATE POLICY "Anyone can view orders by order_number" 
ON public.orders 
FOR SELECT 
USING (true);

-- Allow viewing order items for orders (needed for order confirmation/tracking)
CREATE POLICY "Anyone can view order items" 
ON public.order_items 
FOR SELECT 
USING (true);