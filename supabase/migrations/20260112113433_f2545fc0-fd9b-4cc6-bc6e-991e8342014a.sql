-- Create customer segments table
CREATE TABLE public.customer_segments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  color TEXT NOT NULL DEFAULT '#3B82F6',
  conditions JSONB DEFAULT '[]'::jsonb,
  is_auto BOOLEAN NOT NULL DEFAULT false,
  customer_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create customer segment assignments table
CREATE TABLE public.customer_segment_assignments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  segment_id UUID NOT NULL REFERENCES public.customer_segments(id) ON DELETE CASCADE,
  assigned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(customer_id, segment_id)
);

-- Create customer activities table for timeline
CREATE TABLE public.customer_activities (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID
);

-- Enable RLS
ALTER TABLE public.customer_segments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_segment_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_activities ENABLE ROW LEVEL SECURITY;

-- RLS Policies for customer_segments
CREATE POLICY "Store owners can manage their segments"
ON public.customer_segments
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.stores
    WHERE stores.id = customer_segments.store_id
    AND stores.owner_id = auth.uid()
  )
);

-- RLS Policies for customer_segment_assignments
CREATE POLICY "Store owners can manage segment assignments"
ON public.customer_segment_assignments
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.customer_segments cs
    JOIN public.stores s ON s.id = cs.store_id
    WHERE cs.id = customer_segment_assignments.segment_id
    AND s.owner_id = auth.uid()
  )
);

-- RLS Policies for customer_activities
CREATE POLICY "Store owners can manage customer activities"
ON public.customer_activities
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.stores
    WHERE stores.id = customer_activities.store_id
    AND stores.owner_id = auth.uid()
  )
);

-- Create indexes for performance
CREATE INDEX idx_customer_segments_store_id ON public.customer_segments(store_id);
CREATE INDEX idx_customer_segment_assignments_customer_id ON public.customer_segment_assignments(customer_id);
CREATE INDEX idx_customer_segment_assignments_segment_id ON public.customer_segment_assignments(segment_id);
CREATE INDEX idx_customer_activities_customer_id ON public.customer_activities(customer_id);
CREATE INDEX idx_customer_activities_store_id ON public.customer_activities(store_id);
CREATE INDEX idx_customer_activities_created_at ON public.customer_activities(created_at DESC);

-- Trigger for updated_at
CREATE TRIGGER update_customer_segments_updated_at
BEFORE UPDATE ON public.customer_segments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();