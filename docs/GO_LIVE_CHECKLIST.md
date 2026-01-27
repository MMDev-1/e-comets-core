# E-COMETS Go-Live Checklist

## 🚨 Critical Functionality

### Authentication & Authorization
- [ ] User registration works correctly
- [ ] Login/logout flows function properly
- [ ] Password reset emails are sent and received
- [ ] Role-based access (Admin, Merchant, Customer) restricts correctly
- [ ] Session persistence works across page refreshes
- [ ] Protected routes redirect unauthenticated users

### Store Setup & Management
- [ ] New store creation completes successfully
- [ ] Store settings save and persist (name, logo, currency, etc.)
- [ ] Domain connection/verification works
- [ ] Theme selection applies correctly to storefront
- [ ] Store slug routing resolves properly

### Product Management
- [ ] Product CRUD operations work
- [ ] Image uploads complete and display correctly
- [ ] Variant creation (size, color) functions properly
- [ ] Inventory tracking updates on order placement
- [ ] Category assignment works
- [ ] Product search/filtering operates correctly
- [ ] CSV import processes without errors

### Order Flow (CRITICAL PATH)
- [ ] Add to cart from product listing
- [ ] Add to cart from product detail page
- [ ] Cart quantity updates correctly
- [ ] Cart persists across page navigation
- [ ] Checkout form validation works
- [ ] Shipping method selection calculates correctly
- [ ] Discount code application works
- [ ] Order placement creates order in database
- [ ] Inventory decrements on successful order
- [ ] Order confirmation page displays correctly
- [ ] Order confirmation email sends

### Payment Processing
- [ ] All configured payment methods display
- [ ] COD orders process correctly
- [ ] Bank transfer instructions display
- [ ] WhatsApp payment link generates correctly

### Customer Account
- [ ] Customer registration works
- [ ] Order history displays correctly
- [ ] Address book CRUD operations work
- [ ] Profile updates save correctly

---

## 🔒 Security Checklist

### Database Security
- [ ] All tables have RLS (Row Level Security) enabled
- [ ] RLS policies restrict data to appropriate users
- [ ] No public read access to sensitive data
- [ ] API keys are stored as secrets (not in code)

### Authentication Security
- [ ] Passwords are hashed (handled by Supabase Auth)
- [ ] Session tokens expire appropriately
- [ ] CSRF protection is in place
- [ ] Rate limiting on auth endpoints

### Input Validation
- [ ] All forms validate input before submission
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS prevention (sanitized user input)
- [ ] File upload restrictions (type, size)

### Checkout Security
- [ ] `create_order_atomic` function prevents duplicate orders
- [ ] Session key idempotency prevents double-charging
- [ ] Stock validation occurs server-side
- [ ] Price verification happens server-side (calculate-checkout)

---

## 🎨 Design & UX Checklist

### Visual Consistency
- [ ] Consistent color scheme across all pages
- [ ] Typography is uniform (font families, sizes)
- [ ] Button styles are consistent
- [ ] Spacing/padding follows design system
- [ ] Dark mode works correctly (if enabled)
- [ ] Icons are consistent (Lucide icons)

### Responsive Design
- [ ] Homepage renders correctly on mobile (375px)
- [ ] Product listing grid adapts to screen size
- [ ] Product detail page is mobile-friendly
- [ ] Cart/Checkout works on mobile
- [ ] Dashboard sidebar collapses on mobile
- [ ] Tables scroll horizontally on small screens
- [ ] Touch targets are 44px minimum

### Navigation
- [ ] Header navigation works on all devices
- [ ] Mobile menu opens/closes correctly
- [ ] Mega menu displays categories properly
- [ ] Footer links work
- [ ] Breadcrumbs display correctly
- [ ] Back buttons/navigation work as expected

### Loading States
- [ ] Skeleton loaders appear during data fetch
- [ ] Button loading states prevent double-clicks
- [ ] Page transitions are smooth
- [ ] Error states display user-friendly messages

---

## 🐛 Error Handling Checklist

### Frontend Errors
- [ ] Network errors show retry options
- [ ] Form validation errors are specific and helpful
- [ ] 404 page exists and is styled
- [ ] Empty states have helpful messaging
- [ ] Session timeout redirects to login gracefully

### Backend Errors
- [ ] Edge functions return meaningful error messages
- [ ] Database errors don't expose sensitive info
- [ ] Rate limit errors inform user when to retry
- [ ] Webhook failures are logged

### Edge Cases
- [ ] Empty cart checkout is prevented
- [ ] Out-of-stock items can't be added to cart
- [ ] Expired discount codes show clear error
- [ ] Invalid URLs redirect to 404

---

## ⚡ Performance Checklist

### Loading Speed
- [ ] Images are optimized (WebP format, lazy loading)
- [ ] Code splitting is implemented
- [ ] Assets are cached properly
- [ ] No blocking JavaScript in critical path

### Database Performance
- [ ] Indexes exist on frequently queried columns
- [ ] Queries are optimized (no N+1 problems)
- [ ] Pagination is implemented for large lists

### Caching
- [ ] Static assets have cache headers
- [ ] React Query caching is configured
- [ ] Supabase realtime subscriptions are cleaned up

---

## 🔍 SEO Checklist

### Meta Tags
- [ ] Every page has unique title (< 60 chars)
- [ ] Every page has meta description (< 160 chars)
- [ ] Open Graph tags are set for social sharing
- [ ] Twitter Card tags are configured
- [ ] Canonical URLs prevent duplicate content

### Technical SEO
- [ ] robots.txt is configured correctly
- [ ] sitemap.xml is generated
- [ ] Structured data (JSON-LD) for products
- [ ] URLs are clean and descriptive
- [ ] Images have alt attributes

### Content
- [ ] H1 tags are unique per page
- [ ] Heading hierarchy is correct (H1 → H2 → H3)
- [ ] Internal linking is implemented

---

## 📧 Email & Notifications

### Transactional Emails
- [ ] Order confirmation email sends
- [ ] Shipping notification email works
- [ ] Password reset email delivers
- [ ] Abandoned cart emails send (if configured)

### Email Configuration
- [ ] RESEND_API_KEY is set in Edge Function secrets
- [ ] From email address is verified
- [ ] Email templates render correctly
- [ ] Unsubscribe links work

### In-App Notifications
- [ ] Toast messages appear for actions
- [ ] Admin notification bell works
- [ ] Low stock alerts trigger correctly

---

## 🌐 Environment & Deployment

### Environment Variables
- [ ] `VITE_SUPABASE_URL` is set
- [ ] `VITE_SUPABASE_PUBLISHABLE_KEY` is set
- [ ] `OPENAI_API_KEY` secret is configured (for AI features)
- [ ] `RESEND_API_KEY` secret is configured

### Edge Functions
- [ ] All edge functions are deployed
- [ ] Edge functions have required secrets
- [ ] Edge function logs show no errors

### DNS & Domain
- [ ] Custom domain is configured (if applicable)
- [ ] SSL certificate is active
- [ ] Redirects (www to non-www or vice versa) work

---

## 📊 Analytics & Monitoring

### Tracking
- [ ] Facebook Pixel is configured (if needed)
- [ ] Google Analytics is set up (if needed)
- [ ] Conversion tracking works

### Error Monitoring
- [ ] Console errors are monitored
- [ ] Edge function errors are logged
- [ ] Database errors are tracked

---

## ✅ Final Pre-Launch Steps

1. [ ] Run full checkout flow as a test customer
2. [ ] Place test order with each payment method
3. [ ] Verify order appears in merchant dashboard
4. [ ] Test refund flow
5. [ ] Clear all test orders from production
6. [ ] Run Supabase database linter
7. [ ] Review activity logs for any issues
8. [ ] Backup database before launch
9. [ ] Publish latest code changes
10. [ ] Hard refresh browser cache after publish

---

## 🚀 Post-Launch Monitoring

### First 24 Hours
- [ ] Monitor error logs
- [ ] Check order completion rate
- [ ] Verify emails are delivering
- [ ] Watch for performance issues

### First Week
- [ ] Review abandoned cart rates
- [ ] Check customer support inquiries
- [ ] Monitor database growth
- [ ] Review analytics data

---

**Last Updated:** 2026-01-27  
**Status:** Pre-Launch Review Required
