-- Add checkout_sessions table for idempotency
CREATE TABLE IF NOT EXISTS public.checkout_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  session_key TEXT NOT NULL,
  order_id UUID REFERENCES public.orders(id),
  status TEXT NOT NULL DEFAULT 'pending',
  cart_hash TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (now() + interval '30 minutes'),
  UNIQUE(store_id, session_key)
);

-- Enable RLS
ALTER TABLE public.checkout_sessions ENABLE ROW LEVEL SECURITY;

-- Allow public insert/select for checkout flow
CREATE POLICY "Allow public checkout sessions"
ON public.checkout_sessions
FOR ALL
USING (true)
WITH CHECK (true);

-- Create index for fast lookup
CREATE INDEX idx_checkout_sessions_lookup ON public.checkout_sessions(store_id, session_key);
CREATE INDEX idx_checkout_sessions_expires ON public.checkout_sessions(expires_at);

-- Function to create order with stock validation and idempotency
CREATE OR REPLACE FUNCTION public.create_order_atomic(
  p_session_key TEXT,
  p_store_id UUID,
  p_order_number TEXT,
  p_subtotal NUMERIC,
  p_total NUMERIC,
  p_shipping_amount NUMERIC,
  p_discount_amount NUMERIC,
  p_tax_amount NUMERIC,
  p_payment_method TEXT,
  p_shipping_method_id UUID,
  p_notes TEXT,
  p_shipping_address JSONB,
  p_discount_code TEXT,
  p_items JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order_id UUID;
  v_existing_session RECORD;
  v_item RECORD;
  v_product RECORD;
  v_variant RECORD;
  v_available_qty INTEGER;
  v_errors TEXT[] := '{}';
BEGIN
  -- Check for existing session (idempotency)
  SELECT * INTO v_existing_session
  FROM checkout_sessions
  WHERE store_id = p_store_id AND session_key = p_session_key
  FOR UPDATE;

  IF v_existing_session IS NOT NULL THEN
    IF v_existing_session.status = 'completed' AND v_existing_session.order_id IS NOT NULL THEN
      -- Return existing order (duplicate request)
      RETURN jsonb_build_object(
        'success', true,
        'order_id', v_existing_session.order_id,
        'duplicate', true
      );
    ELSIF v_existing_session.status = 'processing' THEN
      -- Another request is processing
      RETURN jsonb_build_object(
        'success', false,
        'error', 'Order is being processed. Please wait.'
      );
    END IF;
  ELSE
    -- Create session
    INSERT INTO checkout_sessions (store_id, session_key, status)
    VALUES (p_store_id, p_session_key, 'processing');
  END IF;

  -- Update session to processing
  UPDATE checkout_sessions 
  SET status = 'processing' 
  WHERE store_id = p_store_id AND session_key = p_session_key;

  -- Validate stock for each item
  FOR v_item IN SELECT * FROM jsonb_to_recordset(p_items) AS x(
    product_id UUID, variant_id UUID, quantity INTEGER, name TEXT, unit_price NUMERIC
  )
  LOOP
    IF v_item.variant_id IS NOT NULL THEN
      -- Check variant stock
      SELECT id, quantity, is_active INTO v_variant
      FROM product_variants
      WHERE id = v_item.variant_id
      FOR UPDATE;

      IF v_variant IS NULL OR NOT v_variant.is_active THEN
        v_errors := array_append(v_errors, 'Product variant not available: ' || v_item.name);
        CONTINUE;
      END IF;

      -- Check product settings for tracking
      SELECT track_quantity, allow_backorder INTO v_product
      FROM products WHERE id = v_item.product_id;

      IF v_product.track_quantity AND NOT COALESCE(v_product.allow_backorder, false) THEN
        IF v_variant.quantity < v_item.quantity THEN
          v_errors := array_append(v_errors, 
            format('Only %s units available for %s', v_variant.quantity, v_item.name));
        END IF;
      END IF;
    ELSE
      -- Check product stock
      SELECT id, quantity, track_quantity, allow_backorder, is_active INTO v_product
      FROM products
      WHERE id = v_item.product_id AND store_id = p_store_id
      FOR UPDATE;

      IF v_product IS NULL OR NOT v_product.is_active THEN
        v_errors := array_append(v_errors, 'Product not available: ' || v_item.name);
        CONTINUE;
      END IF;

      IF v_product.track_quantity AND NOT COALESCE(v_product.allow_backorder, false) THEN
        IF v_product.quantity < v_item.quantity THEN
          v_errors := array_append(v_errors, 
            format('Only %s units available for %s', v_product.quantity, v_item.name));
        END IF;
      END IF;
    END IF;
  END LOOP;

  -- If stock errors, abort
  IF array_length(v_errors, 1) > 0 THEN
    UPDATE checkout_sessions 
    SET status = 'failed' 
    WHERE store_id = p_store_id AND session_key = p_session_key;
    
    RETURN jsonb_build_object(
      'success', false,
      'errors', to_jsonb(v_errors)
    );
  END IF;

  -- Validate and consume discount code
  IF p_discount_code IS NOT NULL AND p_discount_code != '' THEN
    UPDATE discount_codes
    SET used_count = COALESCE(used_count, 0) + 1
    WHERE store_id = p_store_id
      AND code = p_discount_code
      AND is_active = true
      AND (max_uses IS NULL OR used_count < max_uses);
      
    IF NOT FOUND THEN
      -- Discount no longer valid, but don't block order - just log
      NULL;
    END IF;
  END IF;

  -- Create order
  INSERT INTO orders (
    store_id, order_number, status, subtotal, total,
    shipping_amount, discount_amount, tax_amount,
    payment_method, shipping_method_id, notes, shipping_address
  ) VALUES (
    p_store_id, p_order_number, 'pending', p_subtotal, p_total,
    p_shipping_amount, p_discount_amount, p_tax_amount,
    p_payment_method, p_shipping_method_id, p_notes, p_shipping_address
  )
  RETURNING id INTO v_order_id;

  -- Create order items and deduct stock
  FOR v_item IN SELECT * FROM jsonb_to_recordset(p_items) AS x(
    product_id UUID, variant_id UUID, quantity INTEGER, name TEXT, unit_price NUMERIC
  )
  LOOP
    -- Insert order item
    INSERT INTO order_items (order_id, product_id, variant_id, name, quantity, unit_price, total)
    VALUES (v_order_id, v_item.product_id, v_item.variant_id, v_item.name, 
            v_item.quantity, v_item.unit_price, v_item.unit_price * v_item.quantity);

    -- Deduct stock
    IF v_item.variant_id IS NOT NULL THEN
      UPDATE product_variants
      SET quantity = GREATEST(0, quantity - v_item.quantity)
      WHERE id = v_item.variant_id;
    ELSE
      UPDATE products
      SET quantity = GREATEST(0, quantity - v_item.quantity)
      WHERE id = v_item.product_id AND track_quantity = true;
    END IF;
  END LOOP;

  -- Mark session complete
  UPDATE checkout_sessions
  SET status = 'completed', order_id = v_order_id
  WHERE store_id = p_store_id AND session_key = p_session_key;

  RETURN jsonb_build_object(
    'success', true,
    'order_id', v_order_id,
    'duplicate', false
  );

EXCEPTION WHEN OTHERS THEN
  -- Mark session failed
  UPDATE checkout_sessions 
  SET status = 'failed' 
  WHERE store_id = p_store_id AND session_key = p_session_key;
  
  RETURN jsonb_build_object(
    'success', false,
    'error', SQLERRM
  );
END;
$$;