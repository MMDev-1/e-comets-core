-- Create storage bucket for store media
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'store-media', 
  'store-media', 
  true,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/svg+xml', 'image/webp', 'video/mp4', 'video/webm']
);

-- Create RLS policies for the bucket
CREATE POLICY "Anyone can view store media" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'store-media');

CREATE POLICY "Authenticated users can upload store media" 
ON storage.objects FOR INSERT 
WITH CHECK (bucket_id = 'store-media' AND auth.role() = 'authenticated');

CREATE POLICY "Users can update their own media" 
ON storage.objects FOR UPDATE 
USING (bucket_id = 'store-media' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own media" 
ON storage.objects FOR DELETE 
USING (bucket_id = 'store-media' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Add custom_pages column to stores settings (will be stored in JSON settings)
-- No migration needed as we'll use the existing settings JSONB column