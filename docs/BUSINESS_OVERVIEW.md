# E-COMETS Business & System Overview

> **Audience**: Project Managers, Sales, Stakeholders  
> **Purpose**: Complete understanding of system capabilities, user journeys, and business model

---

## 1. Executive Summary

**E-COMETS** is a multi-tenant SaaS e-commerce platform that enables merchants to create, manage, and scale online stores without technical expertise.

### Value Proposition
- **For Merchants**: Launch a professional online store in minutes with industry-specific themes, AI-powered content generation, and built-in marketing tools
- **For Customers**: Seamless shopping experience across any device with modern checkout flows
- **For the Business**: Recurring subscription revenue with tiered feature gating and usage-based AI consumption

### Key Differentiators
1. **7 Industry-Specific Themes** – Fashion, Beauty, Food, Electronics, Kids, Jewelry, Home
2. **AI-Powered Content** – Product descriptions, homepage generation, section content
3. **Custom Domain Support** – Full SSL and branding under merchant's own domain
4. **No-Code Page Builder** – Drag-and-drop storefront customization
5. **Multi-Channel Notifications** – Email, WhatsApp, and in-app messaging

---

## 2. User Roles & Personas

### 2.1 Platform Admin
**Who**: E-COMETS internal team  
**Access**: `/admin/*` routes  
**Capabilities**:
- Platform-wide analytics and oversight
- Merchant support and live chat
- User and subscription management
- AI governance and prompt template management
- Demo data setup for testing

### 2.2 Merchant (Store Owner)
**Who**: Business owners creating stores  
**Access**: `/dashboard/*` routes  
**Capabilities**:
- Store setup and branding configuration
- Product catalog and inventory management
- Order processing and fulfillment
- Customer relationship management
- Marketing campaigns and discounts
- Staff invitations (plan-gated)
- Custom domain configuration (plan-gated)

### 2.3 Merchant Staff
**Who**: Team members invited by merchant  
**Access**: Limited `/dashboard/*` based on permissions  
**Capabilities**:
- Product and order management
- Customer support
- Limited settings access based on role

### 2.4 Storefront Customer
**Who**: End shoppers  
**Access**: `/store/{slug}/*` or custom domain  
**Capabilities**:
- Browse and search products
- Add to cart and checkout
- Account creation and order history
- Wishlist management
- Order tracking

---

## 3. Complete Feature Inventory

### 3.1 Store Setup & Branding

| Feature | Description | Plans |
|---------|-------------|-------|
| Store Name & Slug | Unique identifier and URL | All |
| Logo & Banner | Visual branding assets | All |
| Primary Color | Theme customization | All |
| Industry Theme | 7 pre-built theme templates | All |
| SEO Metadata | Title, description, OG images | All |
| Social Links | Connect social profiles | All |
| Custom Domain | Use your own domain with SSL | Grow+ |
| White Label | Remove E-COMETS branding | Business+ |

### 3.2 Product & Catalog

| Feature | Description | Plans |
|---------|-------------|-------|
| Product CRUD | Create, edit, delete products | All |
| Product Variants | Size, color, material options | All |
| Product Images | Multiple images per product | All |
| Categories | Hierarchical category tree | All |
| Inventory Tracking | Stock levels and alerts | All |
| Product Labels | Badges like "New", "Sale" | All |
| Info Sections | Custom product details | All |
| Unlimited Products | No product count limit | Grow+ |
| CSV Bulk Import | Import via spreadsheet | Grow+ |
| Catalog Price Rules | Automatic pricing rules | Grow+ |

### 3.3 Orders & Fulfillment

| Feature | Description | Plans |
|---------|-------------|-------|
| Order List | View all orders with filters | All |
| Order Details | Full order information | All |
| Status Updates | Change order status | All |
| Order Timeline | Visual status history | All |
| Invoice Generation | PDF invoice creation | All |
| Shipping Labels | Generate shipping documents | All |
| Refund Processing | Handle returns and refunds | All |

### 3.4 Customer Management

| Feature | Description | Plans |
|---------|-------------|-------|
| Customer List | All customers with details | All |
| Customer Creation | Manual customer entry | All |
| Order History | Per-customer orders | All |
| Address Book | Customer addresses | All |
| Customer Tags | Organize with labels | All |
| Customer Segments | Group customers | Grow+ |

### 3.5 Shipping & Payments

| Feature | Description | Plans |
|---------|-------------|-------|
| Shipping Methods | Flat rate, free, pickup | All |
| Shipping Zones | Regional pricing | All |
| Estimated Delivery | ETA display at checkout | All |
| Cash on Delivery | COD payment option | All |
| Bank Transfer | Wire transfer payments | All |
| Whish/OMT | Local payment methods | All |
| Payment Instructions | Custom payment guidance | All |
| Receipt Upload | Customer payment proof | All |

### 3.6 Marketing & Growth

| Feature | Description | Plans |
|---------|-------------|-------|
| Discount Codes | Percentage/fixed discounts | All |
| Promo Banners | Storefront announcements | All |
| Newsletter | Subscriber collection | All |
| Newsletter Broadcast | Email campaigns | All |
| SEO Tools | Meta optimization | All |
| Facebook Pixel | Conversion tracking | Grow+ |
| Price Rules | Automatic cart discounts | Grow+ |
| Abandoned Cart | Recovery emails | Grow+ |

### 3.7 Content & Pages

| Feature | Description | Plans |
|---------|-------------|-------|
| CMS Pages | Custom content pages | All |
| Page Builder | Visual page editor | All |
| Info Sections | Reusable content blocks | All |
| PRO Sections | Advanced page elements | Grow+ |
| Templates | Saved page layouts | Grow+ |
| Version History | Undo/redo changes | Grow+ |

### 3.8 AI Features

| Feature | Description | Plans |
|---------|-------------|-------|
| AI Product Content | Generate descriptions | Grow+ |
| AI Homepage | Auto-generate homepage | Grow+ |
| AI Section Content | Generate section text | Grow+ |
| AI Image Generation | Create product images | Grow+ |
| AI Recommendations | Smart product suggestions | Grow+ |
| AI Chat Reply | Suggested support responses | Business+ |

### 3.9 Notifications & Messaging

| Feature | Description | Plans |
|---------|-------------|-------|
| Order Emails | Confirmation, shipped, etc. | All |
| Email Templates | Customizable email content | All |
| WhatsApp Notifications | Order alerts to merchant | All |
| WhatsApp Templates | Message customization | All |
| Support Chat Widget | Customer communication | All |
| Low Stock Alerts | Inventory notifications | All |

### 3.10 Team & Access

| Feature | Description | Plans |
|---------|-------------|-------|
| Staff Invitations | Invite team members | Grow+ |
| Role-Based Access | Permission levels | Grow+ |
| Activity Log | Audit trail | Grow+ |

### 3.11 Integrations

| Feature | Description | Plans |
|---------|-------------|-------|
| Shopify Migration | Import from Shopify | All |
| Webhooks | Event notifications | Grow+ |
| API Access | REST API endpoints | Business+ |

---

## 4. User Journey Flows

### 4.1 Merchant Onboarding Journey

```
┌─────────────────────────────────────────────────────────────────┐
│                    MERCHANT ONBOARDING                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. SIGNUP                                                       │
│     └── Email/Password → Account Created                        │
│                                                                  │
│  2. PLAN SELECTION                                               │
│     └── View Plans → Select Tier → Start 7-Day Free Trial       │
│                                                                  │
│  3. STORE SETUP                                                  │
│     ├── Store Name & Slug                                        │
│     ├── Industry Theme Selection                                 │
│     ├── Logo & Branding Upload                                   │
│     └── Progress Tracker Guides Completion                       │
│                                                                  │
│  4. CATALOG BUILDING                                             │
│     ├── Add First Product                                        │
│     ├── Create Categories                                        │
│     ├── Upload Images                                            │
│     └── (Optional) CSV Import for Bulk                           │
│                                                                  │
│  5. CONFIGURATION                                                │
│     ├── Shipping Methods                                         │
│     ├── Payment Methods                                          │
│     ├── Notification Settings                                    │
│     └── (Grow+) Custom Domain                                    │
│                                                                  │
│  6. LAUNCH                                                       │
│     └── Store Goes Live → Share URL → First Customers            │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 4.2 Customer Shopping Journey

```
┌─────────────────────────────────────────────────────────────────┐
│                    CUSTOMER SHOPPING FLOW                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. DISCOVERY                                                    │
│     └── Visit Store URL or Custom Domain                         │
│                                                                  │
│  2. BROWSING                                                     │
│     ├── Homepage with Featured Products                          │
│     ├── Category Navigation / Mega Menu                          │
│     ├── Search & Filter                                          │
│     └── Recently Viewed / AI Recommendations                     │
│                                                                  │
│  3. PRODUCT SELECTION                                            │
│     ├── Product Detail Page                                      │
│     ├── Select Variants (Size/Color)                             │
│     ├── View Product Info Sections                               │
│     └── Add to Cart / Add to Wishlist                            │
│                                                                  │
│  4. CART REVIEW                                                  │
│     ├── Cart Drawer (Quick View)                                 │
│     ├── Cart Page (Full View)                                    │
│     ├── Apply Discount Code                                      │
│     └── Free Shipping Progress Tracker                           │
│                                                                  │
│  5. CHECKOUT                                                     │
│     ├── Contact Information                                      │
│     ├── Shipping Address                                         │
│     ├── Select Shipping Method                                   │
│     ├── Select Payment Method                                    │
│     └── (If Required) Upload Payment Receipt                     │
│                                                                  │
│  6. POST-PURCHASE                                                │
│     ├── Order Confirmation Page                                  │
│     ├── Confirmation Email                                       │
│     ├── Track Order Status                                       │
│     └── (Future) Review & Reorder                                │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 4.3 Order Fulfillment Journey

```
┌─────────────────────────────────────────────────────────────────┐
│                    ORDER FULFILLMENT FLOW                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. ORDER RECEIVED                                               │
│     ├── Merchant Notified (Email + WhatsApp)                     │
│     ├── Order Appears in Dashboard                               │
│     └── Status: "Pending"                                        │
│                                                                  │
│  2. ORDER PROCESSING                                             │
│     ├── Review Order Details                                     │
│     ├── Verify Payment (if COD: pending)                         │
│     ├── Check Inventory                                          │
│     └── Status → "Processing"                                    │
│                                                                  │
│  3. FULFILLMENT                                                  │
│     ├── Generate Shipping Label                                  │
│     ├── Pack Order                                               │
│     ├── Ship with Carrier                                        │
│     └── Status → "Shipped"                                       │
│                                                                  │
│  4. DELIVERY                                                     │
│     ├── Customer Receives Order                                  │
│     ├── Status → "Delivered"                                     │
│     └── Customer Can Track Via Order Page                        │
│                                                                  │
│  5. POST-DELIVERY (if needed)                                    │
│     ├── Handle Returns/Refunds                                   │
│     └── Status → "Refunded" (if applicable)                      │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 5. Subscription & Pricing Model

### 5.1 Plan Tiers

| Plan | Price | Target Customer | Key Differentiators |
|------|-------|-----------------|---------------------|
| **Starter** | $29/mo | Solo entrepreneurs | 100 products, basic features, email support |
| **Grow** | $79/mo | Growing businesses | Unlimited products, AI, custom domain, staff |
| **Business** | $299/mo | Established brands | White label, API access, dedicated manager |
| **Enterprise** | Custom | Large organizations | Multi-store, SLA, custom integrations |

### 5.2 Billing Terms

- **7-Day Free Trial** on all plans
- **Monthly or Annual** billing (20% discount for annual)
- **Trial Reminder** sent 3 days before expiration
- **Grace Period** for failed payments before suspension

### 5.3 Usage Limits by Plan

| Resource | Starter | Grow | Business | Enterprise |
|----------|---------|------|----------|------------|
| Stores | 1 | 1 | 1 | Unlimited |
| Products | 100 | Unlimited | Unlimited | Unlimited |
| Staff | 1 | 5 | 20 | Unlimited |
| AI Requests/mo | 10 | 200 | 1,000 | Unlimited |
| Page Sections | 10 | 25 | 50 | Unlimited |
| Saved Versions | 5 | 15 | 50 | Unlimited |

---

## 6. Technical Architecture (Simplified)

### 6.1 System Components

```
┌─────────────────────────────────────────────────────────────────┐
│                     E-COMETS ARCHITECTURE                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                    FRONTEND (Web App)                     │    │
│  │  React + TypeScript + Tailwind CSS                        │    │
│  │  Hosted on: Vercel                                        │    │
│  │  Domains: *.e-comets.com + Custom Domains                 │    │
│  └─────────────────────────────────────────────────────────┘    │
│                              │                                   │
│                              ▼                                   │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                   CLOUDFLARE EDGE                         │    │
│  │  Custom Hostnames (SSL)                                   │    │
│  │  Origin Proxy Worker                                      │    │
│  └─────────────────────────────────────────────────────────┘    │
│                              │                                   │
│                              ▼                                   │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                    BACKEND (Supabase)                     │    │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐       │    │
│  │  │    Auth     │  │   Database  │  │   Storage   │       │    │
│  │  │  (Sessions) │  │ (Postgres)  │  │  (Assets)   │       │    │
│  │  └─────────────┘  └─────────────┘  └─────────────┘       │    │
│  │                                                           │    │
│  │  ┌─────────────────────────────────────────────────┐     │    │
│  │  │             Edge Functions (Serverless)          │     │    │
│  │  │  AI Content | Emails | Webhooks | Domain Mgmt    │     │    │
│  │  └─────────────────────────────────────────────────┘     │    │
│  └─────────────────────────────────────────────────────────┘    │
│                              │                                   │
│                              ▼                                   │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                  EXTERNAL SERVICES                        │    │
│  │  OpenAI (AI) | Resend (Email) | Cloudflare (DNS/SSL)     │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 6.2 Data Flow Summary

1. **Customer visits store** → Cloudflare routes to Vercel
2. **App loads** → Resolves tenant from domain/subdomain
3. **Data requests** → Supabase Postgres with Row-Level Security
4. **Checkout** → Server-side calculation (tamper-proof)
5. **Post-order** → Edge Functions trigger emails/webhooks
6. **AI requests** → Centralized AI gateway with usage tracking

---

## 7. Security & Compliance

### 7.1 Security Measures

| Area | Implementation |
|------|----------------|
| Authentication | Supabase Auth with session management |
| Authorization | Row-Level Security (RLS) on all tables |
| Data Isolation | Multi-tenant with store_id filtering |
| SSL/TLS | Full encryption via Cloudflare |
| API Security | JWT validation on Edge Functions |
| Sensitive Data | Secrets stored securely (not in code) |

### 7.2 Compliance Considerations

- GDPR-ready data handling
- Customer data isolated by store
- Activity logging for audit trails
- Secure payment method handling (no card storage)

---

## 8. Integrations & Extensibility

### 8.1 Current Integrations

| Integration | Purpose | Availability |
|-------------|---------|--------------|
| Shopify Sync | Migrate products from Shopify | All plans |
| Facebook Pixel | Conversion tracking | Grow+ |
| WhatsApp | Order notifications | All plans |
| Webhooks | Custom event notifications | Grow+ |
| REST API | Programmatic access | Business+ |

### 8.2 Planned Integrations (Roadmap)

- Payment Gateways (Stripe, PayPal)
- Shipping Carriers (FedEx, DHL, Aramex)
- Accounting Software (QuickBooks, Xero)
- Marketing Tools (Mailchimp, Klaviyo)
- POS Systems

---

## 9. Support & Success

### 9.1 Support Channels

| Channel | Description | Plans |
|---------|-------------|-------|
| Email Support | Standard response time | All |
| Priority Support | Fast response time | Grow+ |
| Live Chat | Real-time admin support | Grow+ |
| Dedicated Manager | Personal account manager | Business+ |
| SLA Guarantee | Uptime and response SLA | Enterprise |

### 9.2 Self-Service Resources

- In-app setup wizard with progress tracking
- Contextual help tooltips
- Documentation and guides
- Demo store examples

---

## 10. Key Metrics & KPIs

### 10.1 Business Metrics

| Metric | Description |
|--------|-------------|
| MRR | Monthly Recurring Revenue |
| Churn Rate | Subscription cancellations |
| LTV | Customer Lifetime Value |
| Trial Conversion | Free trial to paid conversion |
| ARPU | Average Revenue Per User |

### 10.2 Platform Metrics

| Metric | Description |
|--------|-------------|
| Active Stores | Stores with activity in 30 days |
| GMV | Gross Merchandise Value processed |
| Orders/Day | Platform-wide order volume |
| AI Usage | AI requests by plan tier |
| Uptime | Platform availability percentage |

### 10.3 Merchant Success Metrics

| Metric | Description |
|--------|-------------|
| Time to First Store | Onboarding speed |
| Time to First Order | Launch success |
| Checkout Conversion | Cart to order rate |
| Order Success Rate | Completed orders |

---

## 11. Glossary

| Term | Definition |
|------|------------|
| **Store** | A merchant's online shop instance |
| **Storefront** | Customer-facing shopping interface |
| **Dashboard** | Merchant admin control panel |
| **Tenant** | Isolated data container per store |
| **RLS** | Row-Level Security (database access control) |
| **Edge Function** | Serverless backend logic |
| **Plan Gating** | Feature restrictions by subscription tier |
| **Custom Domain** | Merchant's own domain (e.g., shop.brand.com) |
| **White Label** | Removal of E-COMETS branding |

---

## 12. Document References

| Document | Purpose |
|----------|---------|
| `docs/ARCHITECTURE_ENGINEERING.md` | Technical implementation details |
| `docs/ARCHITECTURE_PM.md` | Project management view |
| `docs/FEATURES_BY_ROLE.md` | Feature breakdown by user role |
| `docs/QA_CHECKLIST.md` | Quality assurance checklist |
| `docs/DEPLOYMENT_CHECKLIST.md` | Deployment procedures |
| `docs/DEMO_TEST_ACCOUNTS.md` | Test account credentials |

---

*Last Updated: January 2026*
