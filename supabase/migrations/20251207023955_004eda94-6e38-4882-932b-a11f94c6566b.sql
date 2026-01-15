-- 1. Product-Category junction table for multi-category support
CREATE TABLE public.product_categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(product_id, category_id)
);

ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view product categories" ON public.product_categories
  FOR SELECT USING (true);

CREATE POLICY "Store owners can manage product categories" ON public.product_categories
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM products p
      JOIN stores s ON s.id = p.store_id
      WHERE p.id = product_categories.product_id AND s.owner_id = auth.uid()
    )
  );

-- 2. Product labels table (New, Sale, Best Seller, etc.)
CREATE TABLE public.product_labels (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#ef4444',
  background_color TEXT NOT NULL DEFAULT '#fef2f2',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.product_labels ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view active labels" ON public.product_labels
  FOR SELECT USING (is_active = true);

CREATE POLICY "Store owners can manage labels" ON public.product_labels
  FOR ALL USING (
    EXISTS (SELECT 1 FROM stores WHERE stores.id = product_labels.store_id AND stores.owner_id = auth.uid())
  );

-- 3. Product-Label junction table
CREATE TABLE public.product_label_assignments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  label_id UUID NOT NULL REFERENCES public.product_labels(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(product_id, label_id)
);

ALTER TABLE public.product_label_assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view label assignments" ON public.product_label_assignments
  FOR SELECT USING (true);

CREATE POLICY "Store owners can manage label assignments" ON public.product_label_assignments
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM products p
      JOIN stores s ON s.id = p.store_id
      WHERE p.id = product_label_assignments.product_id AND s.owner_id = auth.uid()
    )
  );

-- 4. Catalog price rules table
CREATE TABLE public.catalog_price_rules (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value NUMERIC NOT NULL,
  applies_to TEXT NOT NULL CHECK (applies_to IN ('all', 'category', 'product')),
  category_ids UUID[] DEFAULT '{}',
  product_ids UUID[] DEFAULT '{}',
  min_quantity INTEGER DEFAULT 1,
  priority INTEGER NOT NULL DEFAULT 0,
  starts_at TIMESTAMP WITH TIME ZONE,
  ends_at TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.catalog_price_rules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view active price rules" ON public.catalog_price_rules
  FOR SELECT USING (is_active = true);

CREATE POLICY "Store owners can manage price rules" ON public.catalog_price_rules
  FOR ALL USING (
    EXISTS (SELECT 1 FROM stores WHERE stores.id = catalog_price_rules.store_id AND stores.owner_id = auth.uid())
  );

-- 5. Related/Similar products table
CREATE TABLE public.related_products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  related_product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  relation_type TEXT NOT NULL DEFAULT 'similar' CHECK (relation_type IN ('similar', 'upsell', 'crosssell')),
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(product_id, related_product_id)
);

ALTER TABLE public.related_products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view related products" ON public.related_products
  FOR SELECT USING (true);

CREATE POLICY "Store owners can manage related products" ON public.related_products
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM products p
      JOIN stores s ON s.id = p.store_id
      WHERE p.id = related_products.product_id AND s.owner_id = auth.uid()
    )
  );

-- 6. Add countdown_ends_at to products for countdown timer feature
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS countdown_ends_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS countdown_text TEXT;

-- Create indexes for performance
CREATE INDEX idx_product_categories_product ON public.product_categories(product_id);
CREATE INDEX idx_product_categories_category ON public.product_categories(category_id);
CREATE INDEX idx_product_label_assignments_product ON public.product_label_assignments(product_id);
CREATE INDEX idx_catalog_price_rules_store ON public.catalog_price_rules(store_id);
CREATE INDEX idx_related_products_product ON public.related_products(product_id);