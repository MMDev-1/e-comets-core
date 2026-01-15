-- AI Usage Tracking Table for subscription-based AI features
CREATE TABLE public.ai_usage (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  month_year TEXT NOT NULL, -- Format: YYYY-MM
  requests_used INTEGER NOT NULL DEFAULT 0,
  requests_limit INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(store_id, month_year)
);

-- Enable RLS
ALTER TABLE public.ai_usage ENABLE ROW LEVEL SECURITY;

-- Merchants can view their own AI usage
CREATE POLICY "Merchants can view own AI usage"
ON public.ai_usage
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.stores
    WHERE stores.id = ai_usage.store_id
    AND stores.owner_id = auth.uid()
  )
);

-- System can insert/update (via edge function with service role)
CREATE POLICY "Service role can manage AI usage"
ON public.ai_usage
FOR ALL
USING (true)
WITH CHECK (true);

-- Add image_url column to product_variants if not exists
ALTER TABLE public.product_variants ADD COLUMN IF NOT EXISTS image_url TEXT;

-- Add keywords column to products for AI-generated SEO keywords
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS seo_keywords TEXT[];

-- Trigger for updated_at
CREATE TRIGGER update_ai_usage_updated_at
BEFORE UPDATE ON public.ai_usage
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();