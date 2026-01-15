-- Create shipping_methods table
CREATE TABLE public.shipping_methods (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC NOT NULL DEFAULT 0,
  estimated_days_min INTEGER,
  estimated_days_max INTEGER,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create payment_methods table
CREATE TABLE public.payment_methods (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('cod', 'wish_transfer', 'bank_transfer')),
  name TEXT NOT NULL,
  instructions TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create shipping_labels table
CREATE TABLE public.shipping_labels (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  carrier TEXT NOT NULL,
  tracking_number TEXT,
  label_url TEXT,
  weight NUMERIC,
  dimensions JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add refund and shipping/payment fields to orders
ALTER TABLE public.orders 
ADD COLUMN refund_status TEXT CHECK (refund_status IN ('none', 'pending', 'partial', 'full')),
ADD COLUMN refund_amount NUMERIC DEFAULT 0,
ADD COLUMN refund_reason TEXT,
ADD COLUMN refunded_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN shipping_method_id UUID REFERENCES public.shipping_methods(id),
ADD COLUMN payment_method TEXT;

-- Set default refund_status for existing orders
UPDATE public.orders SET refund_status = 'none' WHERE refund_status IS NULL;

-- Enable RLS
ALTER TABLE public.shipping_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipping_labels ENABLE ROW LEVEL SECURITY;

-- Shipping methods policies
CREATE POLICY "Public can view active shipping methods"
ON public.shipping_methods FOR SELECT
USING (is_active = true);

CREATE POLICY "Store owners can manage shipping methods"
ON public.shipping_methods FOR ALL
USING (EXISTS (
  SELECT 1 FROM stores WHERE stores.id = shipping_methods.store_id AND stores.owner_id = auth.uid()
));

-- Payment methods policies
CREATE POLICY "Public can view active payment methods"
ON public.payment_methods FOR SELECT
USING (is_active = true);

CREATE POLICY "Store owners can manage payment methods"
ON public.payment_methods FOR ALL
USING (EXISTS (
  SELECT 1 FROM stores WHERE stores.id = payment_methods.store_id AND stores.owner_id = auth.uid()
));

-- Shipping labels policies
CREATE POLICY "Store owners can manage shipping labels"
ON public.shipping_labels FOR ALL
USING (EXISTS (
  SELECT 1 FROM orders o
  JOIN stores s ON s.id = o.store_id
  WHERE o.id = shipping_labels.order_id AND s.owner_id = auth.uid()
));

CREATE POLICY "Customers can view their shipping labels"
ON public.shipping_labels FOR SELECT
USING (EXISTS (
  SELECT 1 FROM orders o
  JOIN customers c ON c.id = o.customer_id
  WHERE o.id = shipping_labels.order_id AND c.user_id = auth.uid()
));

-- Add triggers for updated_at
CREATE TRIGGER update_shipping_methods_updated_at
BEFORE UPDATE ON public.shipping_methods
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_payment_methods_updated_at
BEFORE UPDATE ON public.payment_methods
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();