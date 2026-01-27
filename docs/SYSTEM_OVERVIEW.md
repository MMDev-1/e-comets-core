# E-COMETS System Overview

This document summarizes the current architecture, design patterns, feature inventory, and QA status based on the codebase and existing checklists.

## 1) Architecture (Logical)

### Client (SPA)
- React + TypeScript + Vite single-page application.
- Routing via `react-router-dom`.
- State/data fetching via hooks and `@tanstack/react-query`.
- UI primitives via shadcn-ui + Radix + Tailwind.

### Backend Services
- **Supabase** for Postgres, Auth, Storage, and Edge Functions.
- **Edge Functions** implement AI, email, webhooks, domain management, and migration tasks.

### Infrastructure
- **Vercel** hosts the SPA with SPA rewrites and asset caching.
- **Cloudflare Worker** (`cloudflare-worker/origin-proxy.js`) handles custom-domain SSL routing and forwards `X-Forwarded-Host`.
- **Cloudflare Custom Hostnames** used for merchant domains.

## 2) Architecture (Deployment View)

```
Browser
  │
  ├─ https://{store}.e-comets.com or https://{custom-domain}
  │
Cloudflare Edge (Custom Hostnames)
  │
  ├─ Origin Proxy Worker (SNI adapter, forwards host)
  │
  └─ Vercel SPA (React app)
         │
         ├─ Supabase Auth
         ├─ Supabase Postgres + Storage
         └─ Supabase Edge Functions
```

## 3) Core Modules (Frontend)

### Routing & Pages
- Public pages: landing, auth, contact, demo, track order.
- Storefront pages: home, listing, product detail, cart, checkout, wishlist, account, order confirmation.
- Dashboard: merchant admin, plan selection, page builder, theme selector.
- Admin: platform-level admin dashboards.

### Feature Areas (Dashboard)
- Store settings, branding, SEO, footer, contact, social links.
- Catalog: products, variants, categories, inventory, media library, CSV import.
- Orders: list, detail, invoice, timeline, refunds.
- Customers: list, create, CRM.
- Shipping & payments: method configuration + checkout integration.
- Marketing: promos, price rules, discounts, CMS pages, newsletters.
- Notifications: email alerts, WhatsApp templates, email templates, chat widget.
- Domains: custom domain registration, DNS guidance, verification, redirects.
- Webhooks: endpoints, events, signatures, delivery.
- Staff access: roles and invitations (plan gated).
- Subscriptions: plan selection, usage limits, AI usage.

### Storefront Themes
- Industry templates: fashion, beauty, food, electronics, kids, jewelry, home.
- Theme-aware header/footer and unified navigation components.

## 4) Backend Edge Functions (Supabase)

### AI & Content
- `generate-content`, `generate-homepage`, `generate-product-content`,
  `generate-section-content`, `generate-section-image`,
  `ai-recommendations`, `ai-chat-reply`, `ai-suggest-reply`.

### Notifications & Email
- `send-contact-email`, `send-order-email`,
  `send-subscription-email`, `send-newsletter-broadcast`.

### Commerce & Operations
- `check-low-stock`, `dispatch-webhook`, `shopify-sync`.

### Domain & Admin
- `manage-custom-hostname`, `verify-domain`,
  `get-all-users`, `invite-admin`.

## 5) Design Patterns & Practices

### Frontend
- **Provider pattern**: `AuthProvider`, React Query, toast/tooltip providers.
- **Hooks as domain logic**: `useAuth`, `useCart`, `useDomainResolver`,
  `usePlanGating`, `useSubscription`, `useWebhookDispatcher`, etc.
- **Feature folders**: `components/dashboard`, `components/storefront`, `pages`.
- **Theme-aware composition** for storefront skins and headers.
- **Type-safe Supabase** via generated DB types.

### Backend
- **Serverless functions** for isolated business logic.
- **Event-driven** flows via webhooks and email notifications.
- **Multi-tenant domain resolution** based on hostnames.

## 6) Security & Access

- **Supabase Auth** for user sessions.
- **RLS** enabled on key tables (see deployment checklist note).
- **Plan gating** for premium features (domains, staff, webhooks, page builder, price rules).
- **Custom domain SSL** handled by Cloudflare + Worker proxy.

## 7) System Status (Current Knowledge)

This repository does not include runtime telemetry. Status below reflects configuration and code references only:

- **Frontend build**: standard Vite config (`npm run build`).
- **Backend connectivity**: Supabase URL + anon key required in env.
- **Edge Functions**: defined in `supabase/functions/*`; JWT verification varies by function.
- **Custom domains**: Cloudflare Worker setup required for SSL.
- **Runtime health**: unknown without environment and live verification.

## 8) QA Status (Full Checklist)

The authoritative QA checklist is in `docs/QA_CHECKLIST.md`.

### Current QA Status
- **Execution state**: Not recorded in repo; checklist entries are unchecked.
- **Recommendation**: run through all checklist sections in a staging environment and log results.

### Coverage Highlights (from checklist)
- Store settings (general, branding, SEO, footer, contact, progress tracking).
- Shipping and payment methods (CRUD, presets, checkout integration).
- Notifications, templates, and chat widget.
- Custom domains (validation, DNS, verification, redirect).
- Webhooks (CRUD, events, signatures).
- Staff access and plan gating.
- Activity log filtering and timestamps.
- Subscription manager (plans, limits, AI usage).
- Cross-feature integrations (checkout + notifications + domains).
- Performance, accessibility, and mobile responsiveness.

## 9) Feature Inventory (Condensed)

- Multi-tenant stores with subdomain/custom domain routing.
- Merchant dashboard for store setup, catalog, orders, customers, analytics.
- Checkout flows with shipping and payment methods.
- AI content generation for products, pages, sections, and images.
- Page builder and CMS pages.
- Webhooks, email, WhatsApp notifications, and chat widget.
- Shopify migration tooling.
- Admin and staff management with plan gating.

## 10) Key Config & Entry Points

- `src/App.tsx`: routing map and global providers.
- `src/hooks/useDomainResolver.ts`: tenant resolution and redirect rules.
- `supabase/functions/*`: serverless business logic.
- `cloudflare-worker/origin-proxy.js`: custom-domain SSL proxy.
- `docs/DEPLOYMENT_CHECKLIST.md`: deployment and env guidance.

