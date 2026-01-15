-- Create theme marketplace table for shared themes
CREATE TABLE public.theme_marketplace (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  preview_image_url TEXT,
  config JSONB NOT NULL,
  industry TEXT NOT NULL,
  author_store_id UUID REFERENCES public.stores(id) ON DELETE SET NULL,
  author_name TEXT,
  downloads_count INTEGER NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_approved BOOLEAN NOT NULL DEFAULT true,
  tags TEXT[],
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create theme versions table for version history
CREATE TABLE public.theme_versions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  name TEXT,
  config JSONB NOT NULL,
  published_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  published_by UUID,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.theme_marketplace ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.theme_versions ENABLE ROW LEVEL SECURITY;

-- Marketplace policies - everyone can view approved themes
CREATE POLICY "Anyone can view approved marketplace themes"
ON public.theme_marketplace FOR SELECT
USING (is_approved = true);

-- Store owners can submit themes to marketplace
CREATE POLICY "Store owners can submit themes"
ON public.theme_marketplace FOR INSERT
WITH CHECK (auth.uid() = (SELECT owner_id FROM public.stores WHERE id = author_store_id));

-- Store owners can update their own themes
CREATE POLICY "Store owners can update their themes"
ON public.theme_marketplace FOR UPDATE
USING (auth.uid() = (SELECT owner_id FROM public.stores WHERE id = author_store_id));

-- Version history policies - store owners only
CREATE POLICY "Store owners can view their version history"
ON public.theme_versions FOR SELECT
USING (auth.uid() = (SELECT owner_id FROM public.stores WHERE id = store_id));

CREATE POLICY "Store owners can create versions"
ON public.theme_versions FOR INSERT
WITH CHECK (auth.uid() = (SELECT owner_id FROM public.stores WHERE id = store_id));

-- Create indexes for performance
CREATE INDEX idx_theme_marketplace_industry ON public.theme_marketplace(industry);
CREATE INDEX idx_theme_marketplace_featured ON public.theme_marketplace(is_featured);
CREATE INDEX idx_theme_versions_store ON public.theme_versions(store_id);
CREATE INDEX idx_theme_versions_published ON public.theme_versions(store_id, published_at DESC);

-- Add trigger for updated_at
CREATE TRIGGER update_theme_marketplace_updated_at
BEFORE UPDATE ON public.theme_marketplace
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();