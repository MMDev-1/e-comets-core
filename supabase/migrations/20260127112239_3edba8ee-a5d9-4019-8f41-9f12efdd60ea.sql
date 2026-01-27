-- Schedule daily low-stock check at 9 AM UTC
SELECT cron.schedule(
  'check-low-stock-daily',
  '0 9 * * *',
  $$
  SELECT net.http_post(
    url := 'https://tnduyridyotplezbmvrc.supabase.co/functions/v1/check-low-stock',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRuZHV5cmlkeW90cGxlemJtdnJjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg0MDQyODUsImV4cCI6MjA4Mzk4MDI4NX0.XjowFPIseartnECdQepgP-MFhTCxfMa4_vLWEVc1Lmo"}'::jsonb,
    body := '{}'::jsonb
  ) AS request_id;
  $$
);

-- Schedule abandoned cart recovery check every hour
SELECT cron.schedule(
  'send-abandoned-cart-emails-hourly',
  '0 * * * *',
  $$
  SELECT net.http_post(
    url := 'https://tnduyridyotplezbmvrc.supabase.co/functions/v1/send-abandoned-cart-email',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRuZHV5cmlkeW90cGxlemJtdnJjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg0MDQyODUsImV4cCI6MjA4Mzk4MDI4NX0.XjowFPIseartnECdQepgP-MFhTCxfMa4_vLWEVc1Lmo"}'::jsonb,
    body := '{}'::jsonb
  ) AS request_id;
  $$
);