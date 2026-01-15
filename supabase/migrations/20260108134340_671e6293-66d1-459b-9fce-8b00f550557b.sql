-- Add images column to product_variants for storing multiple variant images
ALTER TABLE public.product_variants 
ADD COLUMN IF NOT EXISTS images jsonb DEFAULT '[]'::jsonb;