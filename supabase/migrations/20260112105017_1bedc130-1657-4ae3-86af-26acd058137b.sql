-- Create inventory movements table for tracking all stock changes
CREATE TABLE public.inventory_movements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  variant_id UUID REFERENCES public.product_variants(id) ON DELETE SET NULL,
  item_name TEXT NOT NULL,
  item_sku TEXT,
  movement_type TEXT NOT NULL, -- 'received', 'sold', 'returned', 'damaged', 'correction', 'import', 'other'
  quantity_before INTEGER NOT NULL,
  quantity_change INTEGER NOT NULL, -- positive for additions, negative for removals
  quantity_after INTEGER NOT NULL,
  reason TEXT,
  notes TEXT,
  reference TEXT, -- order number, import batch id, etc.
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.inventory_movements ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Store owners can view their inventory movements"
ON public.inventory_movements
FOR SELECT
USING (EXISTS (
  SELECT 1 FROM stores
  WHERE stores.id = inventory_movements.store_id
  AND stores.owner_id = auth.uid()
));

CREATE POLICY "Store owners can create inventory movements"
ON public.inventory_movements
FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM stores
  WHERE stores.id = inventory_movements.store_id
  AND stores.owner_id = auth.uid()
));

-- Create index for faster queries
CREATE INDEX idx_inventory_movements_store_id ON public.inventory_movements(store_id);
CREATE INDEX idx_inventory_movements_product_id ON public.inventory_movements(product_id);
CREATE INDEX idx_inventory_movements_created_at ON public.inventory_movements(created_at DESC);