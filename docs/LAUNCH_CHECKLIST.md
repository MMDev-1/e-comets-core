# E-COMETS Production Launch Checklist

**Last Updated:** 2026-01-27  
**Status:** Ready for Launch  
**Purpose:** Step-by-step verification for going live with confidence

---

## 🚀 Launch Readiness Overview

| Category | Status | Priority |
|----------|--------|----------|
| **Security & Data** | ✅ Complete | Critical |
| **Checkout Integrity** | ✅ Complete | Critical |
| **Guest Checkout** | ✅ Complete | High |
| **Email Notifications** | ✅ Configured | High |
| **Scheduled Jobs** | ✅ Active | High |
| **Backup Verification** | ⏳ Manual Check | Critical |
| **E2E Order Test** | ⏳ Manual Test | High |
| **Custom Domain** | ⏳ Optional | Medium |

---

## 🔴 CRITICAL - Before Going Live

### 1. Database Backups ⏳
**Risk: Data Loss**

- [ ] **Verify Supabase backups are enabled**
  - Go to: [Supabase Dashboard → Settings → Database](https://supabase.com/dashboard/project/tnduyridyotplezbmvrc/settings/database)
  - Confirm "Point in Time Recovery" is enabled
  - Note backup retention period (Pro plan: 7 days, Team: 14 days)

- [ ] **Document restore procedure**
  - Test restore to staging if possible
  - Know how to contact Supabase support

### 2. Email Notifications ✅
**Status: Configured**

- [x] **Resend domain verified**: `send.e-comets.com`
- [x] **Email templates updated**: Modern responsive design
- [x] **Supported email types**:
  - Order confirmation
  - Payment received
  - Invoice
  - Shipping notification (with carrier tracking)
  - Delivery confirmation
  - Refund (full & partial)
  - Order canceled
  - Return initiated/approved/completed

**To verify manually:**
- [ ] Place test order with your email
- [ ] Confirm email arrives with correct branding
- [ ] Check [Edge Function logs](https://supabase.com/dashboard/project/tnduyridyotplezbmvrc/functions/send-order-email/logs)

### 3. Scheduled Jobs ✅
**Status: Active via pg_cron**

| Job Name | Schedule | Purpose |
|----------|----------|---------|
| `check-low-stock-daily` | 9:00 AM UTC | Alerts merchants when stock is low |
| `send-abandoned-cart-emails-hourly` | Every hour | Recovers abandoned carts |

**To verify:**
- [ ] Check [cron job history](https://supabase.com/dashboard/project/tnduyridyotplezbmvrc/logs/postgres-logs) after scheduled time
- [ ] Verify [check-low-stock logs](https://supabase.com/dashboard/project/tnduyridyotplezbmvrc/functions/check-low-stock/logs)
- [ ] Verify [abandoned-cart logs](https://supabase.com/dashboard/project/tnduyridyotplezbmvrc/functions/send-abandoned-cart-email/logs)

### 4. Complete E2E Order Test ⏳
**Risk: Broken Checkout**

**Guest Checkout Flow:**
- [ ] Visit storefront: `/store/oleum-perfumes`
- [ ] Add product to cart
- [ ] Proceed to checkout (don't log in)
- [ ] Fill shipping details with your email
- [ ] Select "Cash on Delivery"
- [ ] Place order

**Verify:**
- [ ] Order confirmation page displays
- [ ] Email received in inbox
- [ ] Order appears in merchant dashboard
- [ ] Product stock decremented
- [ ] Customer created in customers list (tagged `[guest]`)

**Edge Cases:**
- [ ] Empty cart → Checkout blocked
- [ ] Missing required fields → Validation error
- [ ] Invalid coupon → Error message displayed
- [ ] Out of stock → Clear error, no order created
- [ ] Double-click submit → Only one order created (idempotency)

---

## 🟠 HIGH PRIORITY - First Week Live

### 5. Store Configuration Audit

**For each active store, verify:**

- [ ] **Store Settings**
  - Store name and logo configured
  - Contact email and phone set
  - Business address entered
  - Currency configured correctly
  - Tax settings configured

- [ ] **Products**
  - All products have images
  - Prices are correct
  - Stock quantities accurate
  - Categories organized

- [ ] **Shipping Methods**
  - At least one shipping method active
  - Shipping rates configured
  - Delivery time estimates set

- [ ] **Payment Methods**
  - At least one payment method active
  - Payment instructions clear

### 6. Low Stock Alert Configuration

- [ ] **Set threshold per store**
  - Dashboard → Settings → Notifications → Low Stock Threshold
  - Recommended: 5-10 units

- [ ] **Verify merchant email**
  - Ensure store owner has valid email in profile

### 7. Abandoned Cart Settings

- [ ] **Enable recovery emails per store**
  - Dashboard → Settings → Abandoned Cart
  - Toggle "Enable recovery emails"
  - Set delay (recommended: 1-2 hours)

---

## 🟡 MEDIUM PRIORITY - First Month

### 8. Custom Domain Setup (Optional)

**If using custom domain:**

- [ ] **DNS Configuration**
  ```
  A     @     185.158.133.1
  A     www   185.158.133.1
  TXT   _lovable   lovable_verify=YOUR_TOKEN
  ```

- [ ] **Domain connected in Lovable**
  - Project Settings → Domains → Connect Domain

- [ ] **SSL certificate active**
  - Wait up to 72 hours for propagation

- [ ] **Redirect configured**
  - www → non-www (or vice versa)

### 9. Analytics & Monitoring

- [ ] **Google Analytics 4** (if needed)
  - Add GA4 measurement ID to store settings

- [ ] **Facebook Pixel** ✅
  - Configured: `1262047285299166`

- [ ] **Error monitoring**
  - Review [Supabase Logs](https://supabase.com/dashboard/project/tnduyridyotplezbmvrc/logs/edge-logs) weekly

### 10. SEO Basics

- [ ] Homepage meta title set (under 60 chars)
- [ ] Product meta descriptions populated
- [ ] Category meta descriptions populated
- [ ] robots.txt accessible (`/robots.txt`)
- [ ] Sitemap planned (future enhancement)

---

## 🔒 Security Verification (Complete)

These items were completed in the 7-phase hardening:

- [x] RLS enabled on all tables
- [x] Anonymous access denied on sensitive tables
- [x] Checkout uses atomic server-side function (`create_order_atomic`)
- [x] Stock validated before order creation (FOR UPDATE locks)
- [x] Discount codes validated server-side (`validate_discount_code`)
- [x] Duplicate order prevention via idempotency (`checkout_sessions`)
- [x] Activity logging for audit trail (`activity_log` table)
- [x] AI usage limits enforced (`ai_usage` table)

---

## 📊 Infrastructure Status

### Edge Functions Deployed

| Function | Purpose | Status |
|----------|---------|--------|
| `calculate-checkout` | Server-side totals | ✅ Active |
| `send-order-email` | Order notifications | ✅ Active |
| `send-abandoned-cart-email` | Cart recovery | ✅ Active |
| `check-low-stock` | Inventory alerts | ✅ Active |
| `ai-recommendations` | Product suggestions | ✅ Active |
| `generate-content` | AI content | ✅ Active |
| `verify-domain` | Domain verification | ✅ Active |

### Database Functions

| Function | Purpose |
|----------|---------|
| `create_order_atomic` | Atomic order creation with stock locking |
| `validate_discount_code` | Server-side coupon validation |
| `log_activity` | Audit trail logging |
| `increment_ai_usage` | AI request tracking |
| `get_plan_limits` | Subscription tier limits |

### Secrets Configured

- [x] `RESEND_API_KEY` - Email delivery
- [x] `LOVABLE_API_KEY` - AI gateway
- [x] `FACEBOOK_PIXEL_ID` - Analytics
- [x] Supabase auto-configured keys

---

## 📋 Known Gaps (Future Releases)

### Not Yet Implemented

| Feature | Priority | Notes |
|---------|----------|-------|
| Stripe payments | High (if needed) | COD-only currently |
| Product reviews | High | Increases conversions |
| Full-text search | High | Currently basic filtering |
| Multi-currency checkout | Medium | Display only, single currency |
| Returns portal | Medium | Manual process |
| Loyalty points | Low | Future enhancement |

### Partially Implemented

| Feature | Status | Gap |
|---------|--------|-----|
| Abandoned cart | ✅ Complete | Scheduler active |
| Low stock alerts | ✅ Complete | Scheduler active |
| Email tracking | Sends work | No delivery confirmation logging |

---

## 🧪 Quick Test Scenarios

### Order Happy Path (5 min)
1. Visit storefront
2. Add product to cart
3. Checkout as guest (enter email)
4. Select COD payment
5. Place order
6. ✓ Confirm: Order confirmation page shows
7. ✓ Confirm: Email received (if Resend configured)
8. ✓ Confirm: Order visible in merchant dashboard
9. ✓ Confirm: Stock decreased

### Order Edge Cases (10 min)
1. **Empty cart** → Checkout should be blocked
2. **Missing required fields** → Validation error shown
3. **Invalid coupon** → Error message displayed
4. **Out of stock** → Clear error, no order created
5. **Double-click submit** → Only one order created

### Admin Functions (10 min)
1. **Update order status** → Status changes, email sent
2. **Process refund** → Refund email sent
3. **Add shipping label** → Tracking number visible
4. **View analytics** → Dashboard loads correctly

---

## 📞 Support & Escalation

### If Issues Occur

1. **Check Edge Function logs**
   - [All Functions](https://supabase.com/dashboard/project/tnduyridyotplezbmvrc/functions)

2. **Check Database logs**
   - [Postgres Logs](https://supabase.com/dashboard/project/tnduyridyotplezbmvrc/logs/postgres-logs)

3. **Review activity_log table**
   - Check for recent mutations and errors

### Emergency Contacts

- Supabase Support: support.supabase.com
- Resend Support: resend.com/support
- Lovable Support: docs.lovable.dev

---

## ✅ Final Sign-Off

| Reviewer | Date | Status |
|----------|------|--------|
| Technical Lead | _____ | ☐ Approved |
| Merchant Owner | _____ | ☐ Approved |
| QA Tester | _____ | ☐ Approved |

---

## 📝 Launch Day Checklist

**Morning of Launch:**
- [ ] Verify all Edge Functions are deployed
- [ ] Check pg_cron jobs are running
- [ ] Test one order end-to-end
- [ ] Verify emails are delivering
- [ ] Confirm analytics tracking

**After Launch (First Hour):**
- [ ] Monitor Edge Function logs for errors
- [ ] Check first real orders are processed
- [ ] Verify stock is decrementing correctly
- [ ] Confirm merchant notifications working

**End of Day 1:**
- [ ] Review all orders processed
- [ ] Check for any failed emails
- [ ] Review abandoned cart recovery
- [ ] Note any customer feedback

---

*Generated: 2026-01-27*  
*Next Review: After first 100 orders*
