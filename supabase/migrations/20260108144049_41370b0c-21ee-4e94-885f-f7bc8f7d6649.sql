-- Create import_history table to track Shopify migrations
CREATE TABLE public.import_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE,
  status TEXT NOT NULL DEFAULT 'in_progress',
  total_products INTEGER NOT NULL DEFAULT 0,
  imported INTEGER NOT NULL DEFAULT 0,
  updated INTEGER NOT NULL DEFAULT 0,
  skipped INTEGER NOT NULL DEFAULT 0,
  failed INTEGER NOT NULL DEFAULT 0,
  invalid_rows INTEGER NOT NULL DEFAULT 0,
  product_ids UUID[] DEFAULT '{}',
  file_name TEXT,
  options JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.import_history ENABLE ROW LEVEL SECURITY;

-- Store owners can manage their import history
CREATE POLICY "Store owners can manage import history"
ON public.import_history
FOR ALL
USING (EXISTS (
  SELECT 1 FROM stores
  WHERE stores.id = import_history.store_id
  AND stores.owner_id = auth.uid()
));

-- Create index for faster lookups
CREATE INDEX idx_import_history_store_id ON public.import_history(store_id);
CREATE INDEX idx_import_history_status ON public.import_history(status);