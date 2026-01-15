-- Add phone column to profiles table for admin visibility
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone text;