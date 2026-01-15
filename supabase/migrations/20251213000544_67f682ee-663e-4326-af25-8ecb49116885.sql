-- Create subscription_settings table for dynamic pricing
CREATE TABLE public.subscription_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key text NOT NULL UNIQUE,
  setting_value text NOT NULL,
  description text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.subscription_settings ENABLE ROW LEVEL SECURITY;

-- Public can read settings
CREATE POLICY "Public can view subscription settings"
ON public.subscription_settings FOR SELECT
USING (true);

-- Only admins can manage settings
CREATE POLICY "Admins can manage subscription settings"
ON public.subscription_settings FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- Insert default settings
INSERT INTO public.subscription_settings (setting_key, setting_value, description) VALUES
('monthly_price', '29.99', 'Monthly subscription price in USD'),
('currency', 'USD', 'Currency for subscription payments'),
('whish_phone', '', 'Whish Transfer phone number'),
('omt_account', '', 'OMT account number/name'),
('bank_name', '', 'Bank name for transfers'),
('bank_account', '', 'Bank account number'),
('bank_iban', '', 'Bank IBAN'),
('payment_instructions', 'Please transfer the subscription amount using one of the methods below. After payment, enter the transaction reference number.', 'Payment instructions text'),
('trial_days', '14', 'Number of trial days for new stores');

-- Add trigger for updated_at
CREATE TRIGGER update_subscription_settings_updated_at
BEFORE UPDATE ON public.subscription_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();