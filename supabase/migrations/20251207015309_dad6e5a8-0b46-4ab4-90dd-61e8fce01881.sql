-- Create wishlist table for customers to save products
CREATE TABLE public.wishlists (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(customer_id, product_id)
);

-- Enable Row Level Security
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;

-- Customers can view their own wishlist
CREATE POLICY "Customers can view their wishlist"
ON public.wishlists
FOR SELECT
USING (EXISTS (
  SELECT 1 FROM customers
  WHERE customers.id = wishlists.customer_id
  AND customers.user_id = auth.uid()
));

-- Customers can add to their wishlist
CREATE POLICY "Customers can add to wishlist"
ON public.wishlists
FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM customers
  WHERE customers.id = wishlists.customer_id
  AND customers.user_id = auth.uid()
));

-- Customers can remove from their wishlist
CREATE POLICY "Customers can remove from wishlist"
ON public.wishlists
FOR DELETE
USING (EXISTS (
  SELECT 1 FROM customers
  WHERE customers.id = wishlists.customer_id
  AND customers.user_id = auth.uid()
));

-- Store owners can view wishlists for their store
CREATE POLICY "Store owners can view wishlists"
ON public.wishlists
FOR SELECT
USING (EXISTS (
  SELECT 1 FROM stores
  WHERE stores.id = wishlists.store_id
  AND stores.owner_id = auth.uid()
));

-- Create index for faster lookups
CREATE INDEX idx_wishlists_customer_id ON public.wishlists(customer_id);
CREATE INDEX idx_wishlists_product_id ON public.wishlists(product_id);
CREATE INDEX idx_wishlists_store_id ON public.wishlists(store_id);