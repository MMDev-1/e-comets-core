-- Create user_store_access table for granular access control
CREATE TABLE public.user_store_access (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  access_level text NOT NULL DEFAULT 'view' CHECK (access_level IN ('view', 'edit', 'admin')),
  granted_by uuid,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE (user_id, store_id)
);

-- Enable RLS
ALTER TABLE public.user_store_access ENABLE ROW LEVEL SECURITY;

-- Only admins can manage user store access
CREATE POLICY "Admins can view all user store access" 
ON public.user_store_access 
FOR SELECT 
USING (has_role('admin'::app_role, auth.uid()));

CREATE POLICY "Admins can create user store access" 
ON public.user_store_access 
FOR INSERT 
WITH CHECK (has_role('admin'::app_role, auth.uid()));

CREATE POLICY "Admins can update user store access" 
ON public.user_store_access 
FOR UPDATE 
USING (has_role('admin'::app_role, auth.uid()));

CREATE POLICY "Admins can delete user store access" 
ON public.user_store_access 
FOR DELETE 
USING (has_role('admin'::app_role, auth.uid()));

-- Users can view their own access grants
CREATE POLICY "Users can view their own access" 
ON public.user_store_access 
FOR SELECT 
USING (auth.uid() = user_id);

-- Add indexes for performance
CREATE INDEX idx_user_store_access_user_id ON public.user_store_access(user_id);
CREATE INDEX idx_user_store_access_store_id ON public.user_store_access(store_id);