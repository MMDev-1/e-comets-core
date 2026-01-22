-- Enable Postgres Changes (Realtime) for support_messages table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'support_messages'
  ) THEN
    EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.support_messages';
  END IF;
END $$;

-- Performance indexes for support chat
CREATE INDEX IF NOT EXISTS idx_support_messages_store_created_at
  ON public.support_messages (store_id, created_at);

CREATE INDEX IF NOT EXISTS idx_support_messages_store_unread
  ON public.support_messages (store_id, is_read, sender_type, created_at);