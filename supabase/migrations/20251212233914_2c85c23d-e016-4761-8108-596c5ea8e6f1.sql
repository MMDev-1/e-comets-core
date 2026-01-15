-- Create newsletter_subscribers table
CREATE TABLE public.newsletter_subscribers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  subscribed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  unsubscribed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(store_id, email)
);

-- Enable RLS
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;

-- Public can subscribe (insert)
CREATE POLICY "Anyone can subscribe to newsletter"
ON public.newsletter_subscribers
FOR INSERT
WITH CHECK (true);

-- Store owners can view their subscribers
CREATE POLICY "Store owners can view subscribers"
ON public.newsletter_subscribers
FOR SELECT
USING (EXISTS (
  SELECT 1 FROM stores
  WHERE stores.id = newsletter_subscribers.store_id
  AND stores.owner_id = auth.uid()
));

-- Store owners can manage subscribers
CREATE POLICY "Store owners can manage subscribers"
ON public.newsletter_subscribers
FOR ALL
USING (EXISTS (
  SELECT 1 FROM stores
  WHERE stores.id = newsletter_subscribers.store_id
  AND stores.owner_id = auth.uid()
));