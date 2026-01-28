-- Fix foreign key constraints to CASCADE ON DELETE for store deletion
-- This ensures that when a store is deleted, all related records are automatically removed

-- Drop and recreate FK constraints with ON DELETE CASCADE

-- store_domains
ALTER TABLE public.store_domains DROP CONSTRAINT IF EXISTS store_domains_store_id_fkey;
ALTER TABLE public.store_domains ADD CONSTRAINT store_domains_store_id_fkey 
  FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE;

-- categories
ALTER TABLE public.categories DROP CONSTRAINT IF EXISTS categories_store_id_fkey;
ALTER TABLE public.categories ADD CONSTRAINT categories_store_id_fkey 
  FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE;

-- products (will also cascade to variants, order_items via their own FKs)
ALTER TABLE public.products DROP CONSTRAINT IF EXISTS products_store_id_fkey;
ALTER TABLE public.products ADD CONSTRAINT products_store_id_fkey 
  FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE;

-- product_labels
ALTER TABLE public.product_labels DROP CONSTRAINT IF EXISTS product_labels_store_id_fkey;
ALTER TABLE public.product_labels ADD CONSTRAINT product_labels_store_id_fkey 
  FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE;

-- customers
ALTER TABLE public.customers DROP CONSTRAINT IF EXISTS customers_store_id_fkey;
ALTER TABLE public.customers ADD CONSTRAINT customers_store_id_fkey 
  FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE;

-- customer_segments
ALTER TABLE public.customer_segments DROP CONSTRAINT IF EXISTS customer_segments_store_id_fkey;
ALTER TABLE public.customer_segments ADD CONSTRAINT customer_segments_store_id_fkey 
  FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE;

-- customer_activities
ALTER TABLE public.customer_activities DROP CONSTRAINT IF EXISTS customer_activities_store_id_fkey;
ALTER TABLE public.customer_activities ADD CONSTRAINT customer_activities_store_id_fkey 
  FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE;

-- shipping_methods
ALTER TABLE public.shipping_methods DROP CONSTRAINT IF EXISTS shipping_methods_store_id_fkey;
ALTER TABLE public.shipping_methods ADD CONSTRAINT shipping_methods_store_id_fkey 
  FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE;

-- payment_methods
ALTER TABLE public.payment_methods DROP CONSTRAINT IF EXISTS payment_methods_store_id_fkey;
ALTER TABLE public.payment_methods ADD CONSTRAINT payment_methods_store_id_fkey 
  FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE;

-- orders
ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_store_id_fkey;
ALTER TABLE public.orders ADD CONSTRAINT orders_store_id_fkey 
  FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE;

-- discount_codes
ALTER TABLE public.discount_codes DROP CONSTRAINT IF EXISTS discount_codes_store_id_fkey;
ALTER TABLE public.discount_codes ADD CONSTRAINT discount_codes_store_id_fkey 
  FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE;

-- catalog_price_rules
ALTER TABLE public.catalog_price_rules DROP CONSTRAINT IF EXISTS catalog_price_rules_store_id_fkey;
ALTER TABLE public.catalog_price_rules ADD CONSTRAINT catalog_price_rules_store_id_fkey 
  FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE;

-- promo_banners
ALTER TABLE public.promo_banners DROP CONSTRAINT IF EXISTS promo_banners_store_id_fkey;
ALTER TABLE public.promo_banners ADD CONSTRAINT promo_banners_store_id_fkey 
  FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE;

-- cms_pages
ALTER TABLE public.cms_pages DROP CONSTRAINT IF EXISTS cms_pages_store_id_fkey;
ALTER TABLE public.cms_pages ADD CONSTRAINT cms_pages_store_id_fkey 
  FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE;

-- wishlists
ALTER TABLE public.wishlists DROP CONSTRAINT IF EXISTS wishlists_store_id_fkey;
ALTER TABLE public.wishlists ADD CONSTRAINT wishlists_store_id_fkey 
  FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE;

-- newsletter_subscribers
ALTER TABLE public.newsletter_subscribers DROP CONSTRAINT IF EXISTS newsletter_subscribers_store_id_fkey;
ALTER TABLE public.newsletter_subscribers ADD CONSTRAINT newsletter_subscribers_store_id_fkey 
  FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE;

-- inventory_movements
ALTER TABLE public.inventory_movements DROP CONSTRAINT IF EXISTS inventory_movements_store_id_fkey;
ALTER TABLE public.inventory_movements ADD CONSTRAINT inventory_movements_store_id_fkey 
  FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE;

-- import_history
ALTER TABLE public.import_history DROP CONSTRAINT IF EXISTS import_history_store_id_fkey;
ALTER TABLE public.import_history ADD CONSTRAINT import_history_store_id_fkey 
  FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE;

-- ai_usage
ALTER TABLE public.ai_usage DROP CONSTRAINT IF EXISTS ai_usage_store_id_fkey;
ALTER TABLE public.ai_usage ADD CONSTRAINT ai_usage_store_id_fkey 
  FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE;

-- admin_notifications
ALTER TABLE public.admin_notifications DROP CONSTRAINT IF EXISTS admin_notifications_store_id_fkey;
ALTER TABLE public.admin_notifications ADD CONSTRAINT admin_notifications_store_id_fkey 
  FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE;

-- subscription_invoices
ALTER TABLE public.subscription_invoices DROP CONSTRAINT IF EXISTS subscription_invoices_store_id_fkey;
ALTER TABLE public.subscription_invoices ADD CONSTRAINT subscription_invoices_store_id_fkey 
  FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE;

-- theme_marketplace (author)
ALTER TABLE public.theme_marketplace DROP CONSTRAINT IF EXISTS theme_marketplace_author_store_id_fkey;
ALTER TABLE public.theme_marketplace ADD CONSTRAINT theme_marketplace_author_store_id_fkey 
  FOREIGN KEY (author_store_id) REFERENCES public.stores(id) ON DELETE CASCADE;

-- theme_reviews
ALTER TABLE public.theme_reviews DROP CONSTRAINT IF EXISTS theme_reviews_store_id_fkey;
ALTER TABLE public.theme_reviews ADD CONSTRAINT theme_reviews_store_id_fkey 
  FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE;

-- theme_versions
ALTER TABLE public.theme_versions DROP CONSTRAINT IF EXISTS theme_versions_store_id_fkey;
ALTER TABLE public.theme_versions ADD CONSTRAINT theme_versions_store_id_fkey 
  FOREIGN KEY (store_id) REFERENCES public.stores(id) ON DELETE CASCADE;