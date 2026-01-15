-- Add public read policy for verified store domains
-- This allows unauthenticated users to resolve stores by custom domain
CREATE POLICY "Public can view verified store domains"
ON public.store_domains
FOR SELECT
USING (
  status = 'verified' 
  AND ssl_provisioned = true
  AND EXISTS (
    SELECT 1 FROM public.stores
    WHERE stores.id = store_domains.store_id
    AND stores.is_active = true
  )
);
