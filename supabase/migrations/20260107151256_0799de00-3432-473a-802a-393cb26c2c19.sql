-- Create theme reviews table for ratings and reviews
CREATE TABLE public.theme_reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  theme_id UUID NOT NULL REFERENCES public.theme_marketplace(id) ON DELETE CASCADE,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(theme_id, store_id)
);

-- Enable RLS
ALTER TABLE public.theme_reviews ENABLE ROW LEVEL SECURITY;

-- Anyone can view reviews
CREATE POLICY "Anyone can view theme reviews"
ON public.theme_reviews FOR SELECT
USING (true);

-- Store owners can create reviews
CREATE POLICY "Store owners can create reviews"
ON public.theme_reviews FOR INSERT
WITH CHECK (auth.uid() = (SELECT owner_id FROM public.stores WHERE id = store_id));

-- Store owners can update their own reviews
CREATE POLICY "Store owners can update their reviews"
ON public.theme_reviews FOR UPDATE
USING (auth.uid() = (SELECT owner_id FROM public.stores WHERE id = store_id));

-- Store owners can delete their own reviews
CREATE POLICY "Store owners can delete their reviews"
ON public.theme_reviews FOR DELETE
USING (auth.uid() = (SELECT owner_id FROM public.stores WHERE id = store_id));

-- Create indexes
CREATE INDEX idx_theme_reviews_theme ON public.theme_reviews(theme_id);
CREATE INDEX idx_theme_reviews_rating ON public.theme_reviews(theme_id, rating);

-- Add average_rating column to marketplace for caching
ALTER TABLE public.theme_marketplace ADD COLUMN average_rating NUMERIC(2,1) DEFAULT 0;
ALTER TABLE public.theme_marketplace ADD COLUMN reviews_count INTEGER DEFAULT 0;

-- Create trigger to update average rating
CREATE OR REPLACE FUNCTION public.update_theme_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.theme_marketplace
  SET 
    average_rating = (SELECT COALESCE(AVG(rating)::NUMERIC(2,1), 0) FROM public.theme_reviews WHERE theme_id = COALESCE(NEW.theme_id, OLD.theme_id)),
    reviews_count = (SELECT COUNT(*) FROM public.theme_reviews WHERE theme_id = COALESCE(NEW.theme_id, OLD.theme_id))
  WHERE id = COALESCE(NEW.theme_id, OLD.theme_id);
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER update_theme_rating_on_review
AFTER INSERT OR UPDATE OR DELETE ON public.theme_reviews
FOR EACH ROW
EXECUTE FUNCTION public.update_theme_rating();

-- Add trigger for updated_at
CREATE TRIGGER update_theme_reviews_updated_at
BEFORE UPDATE ON public.theme_reviews
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();