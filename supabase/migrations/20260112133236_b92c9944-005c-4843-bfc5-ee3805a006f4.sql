-- Add generated subdomain and domain settings to stores
ALTER TABLE public.stores 
ADD COLUMN IF NOT EXISTS subdomain VARCHAR(100) UNIQUE,
ADD COLUMN IF NOT EXISTS custom_domain VARCHAR(255) UNIQUE,
ADD COLUMN IF NOT EXISTS domain_verified BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS redirect_to_custom_domain BOOLEAN DEFAULT true;

-- Create a function to generate subdomain from slug on insert
CREATE OR REPLACE FUNCTION public.generate_store_subdomain()
RETURNS TRIGGER AS $$
BEGIN
  -- Generate subdomain from slug if not set
  IF NEW.subdomain IS NULL THEN
    NEW.subdomain := NEW.slug;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger to auto-generate subdomain
DROP TRIGGER IF EXISTS set_store_subdomain ON public.stores;
CREATE TRIGGER set_store_subdomain
BEFORE INSERT ON public.stores
FOR EACH ROW
EXECUTE FUNCTION public.generate_store_subdomain();

-- Update existing stores to have subdomains based on their slugs
UPDATE public.stores SET subdomain = slug WHERE subdomain IS NULL;

-- Update store_domains to include redirect settings
ALTER TABLE public.store_domains
ADD COLUMN IF NOT EXISTS redirect_enabled BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS primary_domain BOOLEAN DEFAULT true;