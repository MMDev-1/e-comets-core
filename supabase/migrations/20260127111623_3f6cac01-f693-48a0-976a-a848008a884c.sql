-- Seed default shipping method for Oleum Perfumes
INSERT INTO shipping_methods (store_id, name, description, price, is_active, estimated_days_min, estimated_days_max, sort_order)
VALUES (
  'f4eb4f50-ce69-4ffb-840d-b79f39b77e54',
  'Standard Delivery',
  'Delivery within 3-5 business days',
  5.00,
  true,
  3,
  5,
  1
);

-- Seed default payment method (COD) for Oleum Perfumes
INSERT INTO payment_methods (store_id, name, type, instructions, is_active, sort_order)
VALUES (
  'f4eb4f50-ce69-4ffb-840d-b79f39b77e54',
  'Cash on Delivery',
  'cod',
  'Pay with cash when your order is delivered.',
  true,
  1
);