# E-COMETS Architecture (Engineering)

This document is a detailed technical architecture reference for engineers. It focuses on code structure, runtime flows, data boundaries, and operational considerations.

## 1) System Context

- **Product**: Multi-tenant commerce platform with merchant dashboards and hosted storefronts.
- **Clients**: Browser-based SPA (React) for both merchant admin and storefront.
- **Backend**: Supabase for Auth, Postgres, Storage, and Edge Functions.
- **Infra**: Vercel for hosting SPA; Cloudflare for custom domains + SSL proxy Worker.

## 2) High-Level Runtime Flow

1. **Request arrives** at `https://{custom-domain}` or `https://{subdomain}.e-comets.com`.
2. **Cloudflare** handles custom hostnames and forwards to origin.
3. **Origin Proxy Worker** (if custom domain) forwards to Vercel and preserves host via `X-Forwarded-Host`.
4. **SPA loads** and resolves the tenant store via `useDomainResolver`.
5. **Supabase** queries load store data, products, and tenant-specific configuration.
6. **Checkout** and **post-order** triggers call Edge Functions for email/webhooks/AI.

## 3) Codebase Layout (Key Paths)

```
src/
  App.tsx                         // routing map + providers
  pages/                          // top-level routes
  components/
    dashboard/                    // merchant admin modules
    storefront/                   // storefront UI + themes
  hooks/                          // domain logic hooks
  integrations/supabase/          // Supabase client + types
  lib/                            // configs (plans, page builder, utils)
supabase/
  functions/                      // Edge Functions
  migrations/                     // SQL schema migrations
cloudflare-worker/                // origin proxy for SSL
docs/                             // operational docs
```

## 4) Frontend Architecture

### Providers & Global Services
- `AuthProvider`: wraps auth state and session handling.
- `QueryClientProvider`: cache + async data querying.
- `Toaster/Sonner`: notification UI.
- `TooltipProvider`: UI interactions.

### Routing
- `src/App.tsx` defines all routes:
  - Landing & marketing routes (`/`, `/contact`, `/instagram-to-website`).
  - Auth routes (`/auth`, `/select-plan`).
  - Dashboard routes (`/dashboard/*`, `/admin/*`).
  - Storefront routes (`/store/:storeSlug/*`).

### Data Access
- `supabase` client from `src/integrations/supabase/client.ts`.
- Hooks manage domain logic: `useAuth`, `useCart`, `useStore`, `usePlanGating`, etc.
- Tenant resolution: `useDomainResolver` fetches store by hostname.

### Theming
- Storefront theme components grouped by industry (fashion, beauty, etc).
- Theme-aware headers/footers and unified components.

## 5) Backend & Edge Functions

### Purpose
Supabase Edge Functions encapsulate backend tasks that should not run in the client.

### Function Categories
- **AI & content**: generate product/section/homepage content and images.
- **Notifications**: send order, subscription, contact, newsletter emails.
- **Operations**: low stock checks, webhook dispatch, Shopify sync.
- **Domain mgmt**: verify domain, manage custom hostnames.
- **Admin**: invite admin, get all users.

### Invocation Paths
- Client calls the Edge Functions through Supabase Function endpoints.
- Some functions are public; security should be validated per function.

## 6) Tenant & Domain Resolution

### Rule Order
1. If on a **custom domain**, resolve by `custom_domain` with `domain_verified`.
2. If on a **platform subdomain**, resolve by `subdomain`.
3. If on **local/dev**, resolve by slug route (`/store/:slug`).

### Redirect Behavior
If store has verified custom domain and redirect flag, subdomain traffic redirects to custom domain.

## 7) Data Model (Conceptual)

Core entities (high level):
- `stores` (tenant root)
- `products`, `categories`, `variants`, `inventory`
- `orders`, `order_items`, `payments`, `shipping_methods`
- `customers`, `addresses`
- `discounts`, `price_rules`, `promo_banners`
- `staff`, `roles`, `permissions`
- `webhooks`, `events`, `activity_log`
- `subscriptions`, `plans`, `usage_limits`

Refer to `supabase/migrations` for schema details.

## 8) Cross-Cutting Concerns

### Security
- Supabase Auth for sessions.
- RLS enabled on tables; policies should be reviewed for production.
- Plan gating for premium features.

### Observability
- No centralized logging system in repo.
- Edge Function logs available in Supabase dashboard.

### Performance
- SPA assets cached via Vercel.
- Images stored in Supabase Storage.
- React Query caching for data reuse.

## 9) Environments & Configuration

### Required Environment Vars (Frontend)
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- Optional: `VITE_FACEBOOK_PIXEL_ID`

### Secrets (Supabase)
- `OPENAI_API_KEY`, `RESEND_API_KEY`
- Cloudflare `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ZONE_ID`

## 10) Operational Notes

### Deployment
- Vercel build pipeline uses `npm run build`.
- SPA rewrites in `vercel.json`.

### Custom Domains
- Cloudflare Worker (`origin-proxy`) required for SSL for custom domains.
- Domain verification uses Edge Functions and Cloudflare Custom Hostnames.

## 11) Engineering Checklist (Quick Start)

- Verify env vars in `.env` or deployment settings.
- Ensure Supabase project is configured and migrations applied.
- Deploy Cloudflare worker before enabling custom domains.
- Validate Edge Functions and secrets.

