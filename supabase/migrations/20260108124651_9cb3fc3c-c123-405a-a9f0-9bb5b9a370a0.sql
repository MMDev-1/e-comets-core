-- Create admin notifications table
CREATE TABLE public.admin_notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  type TEXT NOT NULL, -- 'new_store', 'payment_pending', 'payment_submitted', 'trial_ending', 'subscription_expired'
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  store_id UUID REFERENCES public.stores(id) ON DELETE CASCADE,
  is_read BOOLEAN NOT NULL DEFAULT false,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.admin_notifications ENABLE ROW LEVEL SECURITY;

-- Only admins can view notifications
CREATE POLICY "Admins can view all notifications" 
ON public.admin_notifications 
FOR SELECT 
USING (has_role(auth.uid(), 'admin'::app_role));

-- Only admins can update notifications (mark as read)
CREATE POLICY "Admins can update notifications" 
ON public.admin_notifications 
FOR UPDATE 
USING (has_role(auth.uid(), 'admin'::app_role));

-- Only admins can delete notifications
CREATE POLICY "Admins can delete notifications" 
ON public.admin_notifications 
FOR DELETE 
USING (has_role(auth.uid(), 'admin'::app_role));

-- System can insert notifications (via triggers)
CREATE POLICY "System can insert notifications" 
ON public.admin_notifications 
FOR INSERT 
WITH CHECK (true);

-- Create function to notify admin when new store is created
CREATE OR REPLACE FUNCTION public.notify_admin_new_store()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.admin_notifications (type, title, message, store_id, metadata)
  VALUES (
    'new_store',
    'New Store Registered',
    'A new store "' || NEW.name || '" has been created and is on trial.',
    NEW.id,
    jsonb_build_object('store_name', NEW.name, 'store_slug', NEW.slug, 'owner_id', NEW.owner_id)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for new store notifications
CREATE TRIGGER notify_admin_on_new_store
AFTER INSERT ON public.stores
FOR EACH ROW
EXECUTE FUNCTION public.notify_admin_new_store();

-- Create function to notify admin when payment is submitted
CREATE OR REPLACE FUNCTION public.notify_admin_payment_submitted()
RETURNS TRIGGER AS $$
BEGIN
  -- Only notify when payment_reference is added (payment submitted)
  IF NEW.payment_reference IS NOT NULL AND (OLD.payment_reference IS NULL OR OLD.payment_reference = '') THEN
    INSERT INTO public.admin_notifications (type, title, message, store_id, metadata)
    VALUES (
      'payment_submitted',
      'Payment Verification Required',
      'A payment has been submitted for invoice #' || NEW.invoice_number || ' - $' || NEW.amount || ' ' || NEW.currency,
      NEW.store_id,
      jsonb_build_object(
        'invoice_id', NEW.id,
        'invoice_number', NEW.invoice_number,
        'amount', NEW.amount,
        'currency', NEW.currency,
        'payment_method', NEW.payment_method,
        'payment_reference', NEW.payment_reference
      )
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for payment submitted notifications
CREATE TRIGGER notify_admin_on_payment_submitted
AFTER UPDATE ON public.subscription_invoices
FOR EACH ROW
EXECUTE FUNCTION public.notify_admin_payment_submitted();