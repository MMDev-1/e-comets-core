-- Create support chat messages table for merchant-admin communication
CREATE TABLE public.support_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL,
  sender_type TEXT NOT NULL CHECK (sender_type IN ('merchant', 'admin')),
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create index for faster queries
CREATE INDEX idx_support_messages_store_id ON public.support_messages(store_id);
CREATE INDEX idx_support_messages_created_at ON public.support_messages(created_at DESC);

-- Enable RLS
ALTER TABLE public.support_messages ENABLE ROW LEVEL SECURITY;

-- Policy: Store owners can view and send messages for their stores
CREATE POLICY "Store owners can view their support messages"
  ON public.support_messages
  FOR SELECT
  USING (
    public.is_store_owner(store_id) OR 
    public.has_role('admin'::app_role, auth.uid())
  );

CREATE POLICY "Store owners can send support messages"
  ON public.support_messages
  FOR INSERT
  WITH CHECK (
    (public.is_store_owner(store_id) AND sender_type = 'merchant') OR
    (public.has_role('admin'::app_role, auth.uid()) AND sender_type = 'admin')
  );

-- Policy: Admins can update read status
CREATE POLICY "Admins can update message read status"
  ON public.support_messages
  FOR UPDATE
  USING (
    public.has_role('admin'::app_role, auth.uid()) OR
    public.is_store_owner(store_id)
  );

-- Create support FAQ table for quick answers
CREATE TABLE public.support_faq (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'general',
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for FAQ
ALTER TABLE public.support_faq ENABLE ROW LEVEL SECURITY;

-- Everyone can read active FAQs
CREATE POLICY "Anyone can read active FAQs"
  ON public.support_faq
  FOR SELECT
  USING (is_active = true);

-- Only admins can manage FAQs
CREATE POLICY "Admins can manage FAQs"
  ON public.support_faq
  FOR ALL
  USING (public.has_role('admin'::app_role, auth.uid()));