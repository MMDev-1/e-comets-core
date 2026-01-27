# Demo Data & Test Accounts Guide

This document provides comprehensive test accounts and demo scenarios for all user roles in the Ecomets platform.

## 🔐 Test Accounts

### How to Create Test Accounts

1. Go to [Supabase Auth Users](https://supabase.com/dashboard/project/tnduyridyotplezbmvrc/auth/users)
2. Click "Add user" → "Create new user"
3. Use the credentials below

---

## 👤 User Role: Super Admin

**Email:** `admin@ecomets.test`  
**Password:** `Admin@Demo2024!`  
**Role:** `admin`

### Setup Steps:
```sql
-- After creating the user in Supabase Auth, run:
INSERT INTO user_roles (user_id, role)
SELECT id, 'admin'::app_role FROM auth.users WHERE email = 'admin@ecomets.test';
```

### Test Scenarios:

| ID | Scenario | Steps | Expected Result |
|:---|:---------|:------|:----------------|
| SA-01 | Access Admin Dashboard | Login → Navigate to `/admin` | Full dashboard access |
| SA-02 | View All Stores | Admin → Store Management | See all merchant stores |
| SA-03 | Manage AI Governance | Admin → AI Governance | Access prompt templates, logs |
| SA-04 | View Platform Analytics | Admin → Analytics | Platform-wide metrics |
| SA-05 | User Management | Admin → Users | CRUD operations on users |
| SA-06 | Access Control | Admin → Access Control | Manage roles and permissions |
| SA-07 | Support Chat (Admin Side) | Admin → Support | View/respond to merchant tickets |
| SA-08 | Newsletter Broadcast | Admin → Newsletter | Send platform-wide emails |
| SA-09 | Activity Logs | Admin → Activity | View all system activity |

---

## 🏪 User Role: Merchant (Store Owner)

**Email:** `merchant@ecomets.test`  
**Password:** `Merchant@Demo2024!`  
**Role:** `merchant`

### Setup Steps:
```sql
-- After creating the user in Supabase Auth, run:
INSERT INTO user_roles (user_id, role)
SELECT id, 'merchant'::app_role FROM auth.users WHERE email = 'merchant@ecomets.test';

-- Create a demo store for this merchant
INSERT INTO stores (name, slug, owner_id, subscription_plan, subscription_status, theme, settings)
SELECT 
  'Demo Fashion Store',
  'demo-fashion',
  id,
  'business'::subscription_plan,
  'active'::subscription_status,
  'fashion'::store_theme,
  '{"currency": "USD", "contactEmail": "merchant@ecomets.test", "contactPhone": "+1234567890"}'::jsonb
FROM auth.users WHERE email = 'merchant@ecomets.test';
```

### Test Scenarios:

| ID | Scenario | Steps | Expected Result |
|:---|:---------|:------|:----------------|
| MO-01 | Dashboard Access | Login → `/dashboard` | View store overview |
| MO-02 | Create Product | Products → Add New | Product saved to database |
| MO-03 | AI Content Generation | Product → AI Assistant | SEO content generated |
| MO-04 | Manage Categories | Categories → Add/Edit | Category hierarchy works |
| MO-05 | Process Order | Orders → View → Update Status | Order status changes, email sent |
| MO-06 | Customer Management | Customers → View/Edit | Customer data accessible |
| MO-07 | Discount Codes | Discounts → Create | Code validates at checkout |
| MO-08 | Theme Customization | Theme → Select/Configure | Store appearance updates |
| MO-09 | Page Builder | Pages → Edit Homepage | Sections save correctly |
| MO-10 | Analytics | Analytics tab | Charts show store data |
| MO-11 | Shipping Methods | Settings → Shipping | Methods appear at checkout |
| MO-12 | Payment Methods | Settings → Payments | Payment options configured |
| MO-13 | Staff Access | Settings → Staff | Invite and manage staff |
| MO-14 | Domain Connect | Settings → Domain | Custom domain setup flow |
| MO-15 | AI Usage Limits | Use AI until limit | Plan gating enforced |

---

## 👥 User Role: Merchant Staff

**Email:** `staff@ecomets.test`  
**Password:** `Staff@Demo2024!`  
**Role:** `merchant` (with limited `user_store_access`)

### Setup Steps:
```sql
-- After creating the user in Supabase Auth
INSERT INTO user_roles (user_id, role)
SELECT id, 'merchant'::app_role FROM auth.users WHERE email = 'staff@ecomets.test';

-- Grant access to the demo store with 'staff' level
INSERT INTO user_store_access (user_id, store_id, access_level, granted_by)
SELECT 
  u.id,
  s.id,
  'staff',
  s.owner_id
FROM auth.users u, stores s 
WHERE u.email = 'staff@ecomets.test' AND s.slug = 'demo-fashion';
```

### Test Scenarios:

| ID | Scenario | Steps | Expected Result |
|:---|:---------|:------|:----------------|
| ST-01 | Limited Dashboard | Login → Dashboard | See assigned store only |
| ST-02 | View Products | Products tab | Read access to products |
| ST-03 | Process Orders | Orders → Update | Can update order status |
| ST-04 | Cannot Delete Store | Settings | No delete option visible |
| ST-05 | No Billing Access | Subscription tab | Hidden or locked |
| ST-06 | Customer View | Customers tab | Read-only or limited edit |

---

## 🛒 User Role: Customer (Storefront)

**Email:** `customer@ecomets.test`  
**Password:** `Customer@Demo2024!`  
**Role:** `customer`

### Setup Steps:
```sql
-- After creating the user in Supabase Auth
INSERT INTO user_roles (user_id, role)
SELECT id, 'customer'::app_role FROM auth.users WHERE email = 'customer@ecomets.test';

-- Create customer record linked to demo store
INSERT INTO customers (email, first_name, last_name, phone, store_id, user_id, accepts_marketing)
SELECT 
  'customer@ecomets.test',
  'Demo',
  'Customer',
  '+1987654321',
  s.id,
  u.id,
  true
FROM auth.users u, stores s 
WHERE u.email = 'customer@ecomets.test' AND s.slug = 'demo-fashion';

-- Add a sample address
INSERT INTO customer_addresses (customer_id, first_name, last_name, address_line1, city, postal_code, country, is_default)
SELECT 
  c.id,
  'Demo',
  'Customer',
  '123 Test Street',
  'New York',
  '10001',
  'USA',
  true
FROM customers c WHERE c.email = 'customer@ecomets.test';
```

### Test Scenarios:

| ID | Scenario | Steps | Expected Result |
|:---|:---------|:------|:----------------|
| CU-01 | Browse Storefront | Visit store URL | Products display correctly |
| CU-02 | View Product Detail | Click product | Full product info shown |
| CU-03 | Add to Cart | Click Add to Cart | Cart updates, drawer opens |
| CU-04 | Apply Discount | Enter code at checkout | Discount applied |
| CU-05 | Complete Checkout | Fill form → Place Order | Order created, confirmation shown |
| CU-06 | Guest Checkout | Logout → Checkout | Can complete without account |
| CU-07 | Account Login | Login at /account | Access order history |
| CU-08 | Order History | Account → Orders | Past orders visible |
| CU-09 | Address Book | Account → Addresses | CRUD addresses works |
| CU-10 | Wishlist | Add to wishlist | Items saved |
| CU-11 | Track Order | Order confirmation → Track | Status timeline shows |
| CU-12 | Newsletter Subscribe | Enter email in footer | Subscription saved |

---

## 📦 Sample Demo Data

### Demo Categories
```sql
-- Run after store is created
INSERT INTO categories (store_id, name, slug, description, is_active, show_in_mega_menu, sort_order)
SELECT s.id, name, slug, description, true, true, sort_order
FROM stores s, (VALUES
  ('Women''s Fashion', 'womens-fashion', 'Trendy women''s clothing', 1),
  ('Men''s Fashion', 'mens-fashion', 'Stylish men''s apparel', 2),
  ('Accessories', 'accessories', 'Bags, jewelry, and more', 3),
  ('Sale', 'sale', 'Discounted items', 4)
) AS c(name, slug, description, sort_order)
WHERE s.slug = 'demo-fashion';
```

### Demo Products
```sql
-- Insert sample products
INSERT INTO products (store_id, name, slug, price, compare_at_price, description, short_description, quantity, is_active, is_featured, images)
SELECT 
  s.id,
  p.name,
  p.slug,
  p.price,
  p.compare_price,
  p.description,
  p.short_desc,
  p.qty,
  true,
  p.featured,
  p.images
FROM stores s, (VALUES
  ('Classic White T-Shirt', 'classic-white-tshirt', 29.99, 39.99, 'Premium cotton t-shirt', 'Soft, breathable cotton tee', 100, true, '["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab"]'::jsonb),
  ('Denim Jacket', 'denim-jacket', 89.99, 120.00, 'Vintage-style denim jacket', 'Timeless denim style', 50, true, '["https://images.unsplash.com/photo-1551028719-00167b16eac5"]'::jsonb),
  ('Summer Dress', 'summer-dress', 59.99, NULL, 'Light and breezy summer dress', 'Perfect for warm days', 75, false, '["https://images.unsplash.com/photo-1572804013309-59a88b7e92f1"]'::jsonb),
  ('Leather Handbag', 'leather-handbag', 149.99, 199.99, 'Genuine leather handbag', 'Elegant everyday bag', 30, true, '["https://images.unsplash.com/photo-1548036328-c9fa89d128fa"]'::jsonb)
) AS p(name, slug, price, compare_price, description, short_desc, qty, featured, images)
WHERE s.slug = 'demo-fashion';
```

### Demo Orders
```sql
-- Create sample orders for testing
INSERT INTO orders (store_id, customer_id, order_number, status, subtotal, total, shipping_amount, shipping_address, payment_method)
SELECT 
  s.id,
  c.id,
  'ORD-' || to_char(now(), 'YYYYMMDD') || '-' || substring(gen_random_uuid()::text, 1, 6),
  status::order_status,
  subtotal,
  total,
  shipping,
  '{"firstName": "Demo", "lastName": "Customer", "address": "123 Test St", "city": "New York", "postalCode": "10001", "country": "USA"}'::jsonb,
  'cod'
FROM stores s, customers c, (VALUES
  ('pending', 89.99, 99.99, 10.00),
  ('confirmed', 59.99, 69.99, 10.00),
  ('shipped', 149.99, 159.99, 10.00),
  ('delivered', 29.99, 39.99, 10.00)
) AS o(status, subtotal, total, shipping)
WHERE s.slug = 'demo-fashion' AND c.email = 'customer@ecomets.test';
```

### Demo Discount Code
```sql
INSERT INTO discount_codes (store_id, code, discount_type, discount_value, is_active, starts_at, ends_at, minimum_order)
SELECT s.id, 'DEMO20', 'percentage', 20, true, now(), now() + interval '1 year', 50
FROM stores s WHERE s.slug = 'demo-fashion';
```

---

## 🔄 Full Reset Script

To reset all demo data:

```sql
-- WARNING: This deletes ALL demo data!
DELETE FROM orders WHERE store_id IN (SELECT id FROM stores WHERE slug = 'demo-fashion');
DELETE FROM products WHERE store_id IN (SELECT id FROM stores WHERE slug = 'demo-fashion');
DELETE FROM categories WHERE store_id IN (SELECT id FROM stores WHERE slug = 'demo-fashion');
DELETE FROM customers WHERE store_id IN (SELECT id FROM stores WHERE slug = 'demo-fashion');
DELETE FROM stores WHERE slug = 'demo-fashion';

-- Remove test user roles (users must be deleted via Supabase Auth UI)
DELETE FROM user_roles WHERE user_id IN (
  SELECT id FROM auth.users WHERE email IN (
    'admin@ecomets.test', 
    'merchant@ecomets.test', 
    'staff@ecomets.test', 
    'customer@ecomets.test'
  )
);
```

---

## 🧪 Test Execution Checklist

### Before Testing
- [ ] All test accounts created in Supabase Auth
- [ ] User roles assigned via SQL
- [ ] Demo store created
- [ ] Sample products added
- [ ] Discount codes configured

### Super Admin Tests
- [ ] SA-01 through SA-09 passed

### Merchant Tests  
- [ ] MO-01 through MO-15 passed

### Staff Tests
- [ ] ST-01 through ST-06 passed

### Customer Tests
- [ ] CU-01 through CU-12 passed

### Integration Tests
- [ ] Cross-role access denied (customer can't access admin)
- [ ] Plan gating enforced (starter can't use enterprise features)
- [ ] AI usage limits tracked
- [ ] Order flow complete (browse → cart → checkout → confirmation)
- [ ] Email notifications sent

---

## 📊 Plan Testing Matrix

| Feature | Starter | Grow | Business | Enterprise |
|:--------|:--------|:-----|:---------|:-----------|
| Products Limit | 50 | 500 | 5000 | Unlimited |
| AI Requests/mo | 10 | 100 | 500 | Unlimited |
| Custom Domain | ❌ | ✅ | ✅ | ✅ |
| Staff Access | ❌ | ✅ | ✅ | ✅ |
| Advanced Analytics | ❌ | ❌ | ✅ | ✅ |
| Priority Support | ❌ | ❌ | ✅ | ✅ |

### Plan Testing Steps:
1. Create stores with each plan level
2. Attempt to exceed limits
3. Verify upgrade prompts appear
4. Confirm enterprise has no limits

---

## 🎬 Demo Flow Script

### 5-Minute Quick Demo

1. **Admin View** (1 min)
   - Show platform overview
   - Quick look at AI governance
   - Glance at store management

2. **Merchant View** (2 min)
   - Create a product with AI assistance
   - Show order management
   - Quick theme customization

3. **Customer View** (2 min)
   - Browse products
   - Add to cart
   - Complete checkout
   - Show order confirmation

### 15-Minute Full Demo

Follow all test scenarios in order:
1. SA-01 → SA-03 (Admin)
2. MO-01 → MO-09 (Merchant)
3. CU-01 → CU-07 (Customer)
4. Cross-reference: Show order in both merchant and customer views

---

*Last Updated: January 2026*
