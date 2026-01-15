-- Add image_url column to product_labels for image-based labels
ALTER TABLE public.product_labels ADD COLUMN IF NOT EXISTS image_url text;

-- Add label_type column to indicate if it's a color or image label
ALTER TABLE public.product_labels ADD COLUMN IF NOT EXISTS label_type text NOT NULL DEFAULT 'color';