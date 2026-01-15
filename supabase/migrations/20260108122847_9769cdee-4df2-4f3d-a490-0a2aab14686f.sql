-- Allow admins to view all profiles for user management
CREATE POLICY "Admins can view all profiles"
ON public.profiles
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

-- Prevent admins from creating stores
CREATE OR REPLACE FUNCTION prevent_admin_store_creation()
RETURNS TRIGGER AS $$
BEGIN
  IF has_role(NEW.owner_id, 'admin'::app_role) THEN
    RAISE EXCEPTION 'Administrators cannot create or own stores';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER prevent_admin_store_trigger
BEFORE INSERT ON public.stores
FOR EACH ROW
EXECUTE FUNCTION prevent_admin_store_creation();