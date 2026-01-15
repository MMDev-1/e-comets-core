-- Add new fields to categories table for enhanced management
ALTER TABLE public.categories
ADD COLUMN IF NOT EXISTS show_in_mega_menu boolean NOT NULL DEFAULT true,
ADD COLUMN IF NOT EXISTS icon text,
ADD COLUMN IF NOT EXISTS wallpaper_url text,
ADD COLUMN IF NOT EXISTS meta_title text,
ADD COLUMN IF NOT EXISTS meta_description text;

-- Add index for mega menu queries
CREATE INDEX IF NOT EXISTS idx_categories_mega_menu ON public.categories(store_id, show_in_mega_menu) WHERE is_active = true;