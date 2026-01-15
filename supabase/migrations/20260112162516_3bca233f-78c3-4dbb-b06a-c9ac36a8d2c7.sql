-- Add Cloudflare-specific columns to store_domains table
ALTER TABLE public.store_domains 
ADD COLUMN IF NOT EXISTS cloudflare_hostname_id TEXT,
ADD COLUMN IF NOT EXISTS ssl_status TEXT,
ADD COLUMN IF NOT EXISTS verification_txt_name TEXT,
ADD COLUMN IF NOT EXISTS verification_txt_value TEXT;