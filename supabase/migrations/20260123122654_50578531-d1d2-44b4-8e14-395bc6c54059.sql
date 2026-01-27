-- Create abandoned_carts table to track carts for recovery emails
CREATE TABLE public.abandoned_carts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  customer_email TEXT NOT NULL,
  customer_name TEXT,
  cart_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  cart_total NUMERIC(10,2) NOT NULL DEFAULT 0,
  currency TEXT DEFAULT 'USD',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  reminder_sent_at TIMESTAMP WITH TIME ZONE,
  reminder_count INTEGER DEFAULT 0,
  recovered_at TIMESTAMP WITH TIME ZONE,
  order_id UUID REFERENCES public.orders(id),
  session_id TEXT,
  is_active BOOLEAN DEFAULT true
);

-- Create index for efficient queries
CREATE INDEX idx_abandoned_carts_store_id ON public.abandoned_carts(store_id);
CREATE INDEX idx_abandoned_carts_email ON public.abandoned_carts(customer_email);
CREATE INDEX idx_abandoned_carts_created_at ON public.abandoned_carts(created_at);
CREATE INDEX idx_abandoned_carts_active ON public.abandoned_carts(is_active, reminder_count);

-- Enable RLS
ALTER TABLE public.abandoned_carts ENABLE ROW LEVEL SECURITY;

-- Policy: Store owners can view and manage their abandoned carts
CREATE POLICY "Store owners can view abandoned carts"
  ON public.abandoned_carts
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.stores
      WHERE stores.id = abandoned_carts.store_id
      AND stores.owner_id = auth.uid()
    )
  );

CREATE POLICY "Store owners can update abandoned carts"
  ON public.abandoned_carts
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.stores
      WHERE stores.id = abandoned_carts.store_id
      AND stores.owner_id = auth.uid()
    )
  );

CREATE POLICY "Store owners can delete abandoned carts"
  ON public.abandoned_carts
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.stores
      WHERE stores.id = abandoned_carts.store_id
      AND stores.owner_id = auth.uid()
    )
  );

-- Policy: Anyone can create abandoned carts (for tracking from storefront)
CREATE POLICY "Anyone can create abandoned carts"
  ON public.abandoned_carts
  FOR INSERT
  WITH CHECK (true);

-- Add abandoned cart settings to stores table
ALTER TABLE public.stores
ADD COLUMN IF NOT EXISTS abandoned_cart_enabled BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS abandoned_cart_delay_hours INTEGER DEFAULT 1,
ADD COLUMN IF NOT EXISTS abandoned_cart_max_reminders INTEGER DEFAULT 3,
ADD COLUMN IF NOT EXISTS abandoned_cart_email_subject TEXT DEFAULT 'You left something behind!',
ADD COLUMN IF NOT EXISTS abandoned_cart_email_content TEXT DEFAULT 'Hi {{customer_name}}, you left items in your cart. Complete your purchase now!';

-- Trigger for updated_at
CREATE TRIGGER update_abandoned_carts_updated_at
  BEFORE UPDATE ON public.abandoned_carts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();