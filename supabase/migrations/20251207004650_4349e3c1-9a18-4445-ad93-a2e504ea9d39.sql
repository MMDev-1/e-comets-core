-- Create customer_addresses table for saved addresses
CREATE TABLE public.customer_addresses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  label TEXT DEFAULT 'Home',
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  address_line1 TEXT NOT NULL,
  address_line2 TEXT,
  city TEXT NOT NULL,
  state TEXT,
  postal_code TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'US',
  phone TEXT,
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.customer_addresses ENABLE ROW LEVEL SECURITY;

-- Customers can view their own addresses
CREATE POLICY "Customers can view their own addresses" 
ON public.customer_addresses 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.customers 
    WHERE customers.id = customer_addresses.customer_id 
    AND customers.user_id = auth.uid()
  )
);

-- Customers can insert their own addresses
CREATE POLICY "Customers can insert their own addresses" 
ON public.customer_addresses 
FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.customers 
    WHERE customers.id = customer_addresses.customer_id 
    AND customers.user_id = auth.uid()
  )
);

-- Customers can update their own addresses
CREATE POLICY "Customers can update their own addresses" 
ON public.customer_addresses 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM public.customers 
    WHERE customers.id = customer_addresses.customer_id 
    AND customers.user_id = auth.uid()
  )
);

-- Customers can delete their own addresses
CREATE POLICY "Customers can delete their own addresses" 
ON public.customer_addresses 
FOR DELETE 
USING (
  EXISTS (
    SELECT 1 FROM public.customers 
    WHERE customers.id = customer_addresses.customer_id 
    AND customers.user_id = auth.uid()
  )
);

-- Store owners can manage customer addresses
CREATE POLICY "Store owners can manage customer addresses" 
ON public.customer_addresses 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.customers c
    JOIN public.stores s ON s.id = c.store_id
    WHERE c.id = customer_addresses.customer_id 
    AND s.owner_id = auth.uid()
  )
);

-- Trigger for updated_at
CREATE TRIGGER update_customer_addresses_updated_at
BEFORE UPDATE ON public.customer_addresses
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add INSERT policy for customers table so shoppers can create their customer record
CREATE POLICY "Users can create their own customer record" 
ON public.customers 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Add UPDATE policy for customers to update their own record
CREATE POLICY "Users can update their own customer record" 
ON public.customers 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Add INSERT policy for orders so customers can place orders
CREATE POLICY "Customers can place orders" 
ON public.orders 
FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.customers 
    WHERE customers.id = orders.customer_id 
    AND customers.user_id = auth.uid()
  )
);

-- Add INSERT policy for order_items so customers can add items to their orders
CREATE POLICY "Customers can add order items" 
ON public.order_items 
FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.orders o
    JOIN public.customers c ON c.id = o.customer_id
    WHERE o.id = order_items.order_id 
    AND c.user_id = auth.uid()
  )
);