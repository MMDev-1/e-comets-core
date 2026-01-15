-- Allow guest customers to insert into customers table (for checkout without login)
CREATE POLICY "Anyone can create customer for checkout" 
ON public.customers 
FOR INSERT 
WITH CHECK (true);

-- Allow guest customers to create orders
CREATE POLICY "Anyone can place guest orders" 
ON public.orders 
FOR INSERT 
WITH CHECK (true);

-- Allow guest customers to add order items
CREATE POLICY "Anyone can add order items for checkout" 
ON public.order_items 
FOR INSERT 
WITH CHECK (true);