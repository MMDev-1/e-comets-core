-- Create table to store custom domain configurations
CREATE TABLE public.store_domains (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  domain VARCHAR(255) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  verified_at TIMESTAMP WITH TIME ZONE,
  ssl_provisioned BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(domain),
  UNIQUE(store_id)
);

-- Enable RLS
ALTER TABLE public.store_domains ENABLE ROW LEVEL SECURITY;

-- Policy: Store owners can view their own domain
CREATE POLICY "Store owners can view their domain"
ON public.store_domains
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.stores
    WHERE stores.id = store_domains.store_id
    AND stores.owner_id = auth.uid()
  )
);

-- Policy: Store owners can insert their domain
CREATE POLICY "Store owners can insert their domain"
ON public.store_domains
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.stores
    WHERE stores.id = store_domains.store_id
    AND stores.owner_id = auth.uid()
  )
);

-- Policy: Store owners can update their domain
CREATE POLICY "Store owners can update their domain"
ON public.store_domains
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.stores
    WHERE stores.id = store_domains.store_id
    AND stores.owner_id = auth.uid()
  )
);

-- Policy: Store owners can delete their domain
CREATE POLICY "Store owners can delete their domain"
ON public.store_domains
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.stores
    WHERE stores.id = store_domains.store_id
    AND stores.owner_id = auth.uid()
  )
);

-- Policy: Admins can view all domains
CREATE POLICY "Admins can view all domains"
ON public.store_domains
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

-- Add updated_at trigger
CREATE TRIGGER update_store_domains_updated_at
BEFORE UPDATE ON public.store_domains
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();