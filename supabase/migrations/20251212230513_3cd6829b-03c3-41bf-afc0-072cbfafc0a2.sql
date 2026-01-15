-- Add info_sections column to products table for dynamic details, shipping, care info
ALTER TABLE public.products 
ADD COLUMN IF NOT EXISTS info_sections jsonb DEFAULT '[]'::jsonb;

-- Add a comment to describe the expected structure
COMMENT ON COLUMN public.products.info_sections IS 'Array of {label: string, content: string} objects for product info sections like Details, Shipping, Care';