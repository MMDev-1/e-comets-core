# E-COMETS — unified platform handbook

**Single document** for architecture, **Supabase Edge Functions vs Laravel**, **all `/api/v1` routes**, **Vite ↔ Laravel integration**, **admin ↔ merchant**, and **what is still Supabase-only**.  
_Laravel route source of truth:_ `api/routes/api.php` — regenerate: `cd api && php artisan route:list --path=api/v1`

_Last updated: 2026-03-22_

---

## 1. Repository layout

| Path | Purpose |
|------|---------|
| `src/` | **Product UI** — Vite + React + React Router + shadcn/Tailwind |
| `api/` | **Laravel 12 JSON API** — Sanctum, policies, actions, jobs, tests |
| `supabase/` | Legacy **Postgres + Auth + Storage + Edge Functions** (still used by most of `src/` until migrated) |
| `web/` | Optional **Next.js** client for API smoke tests (not required for Vite-first delivery) |
| `cloudflare-worker/` | Custom-domain / host forwarding |

**Laravel code patterns:** [api/docs/ARCHITECTURE.md](../api/docs/ARCHITECTURE.md) (controllers → FormRequests → Actions → JsonResources).

---

## 2. Environment & flags

### Vite (repo root `.env`)

| Variable | Purpose |
|----------|---------|
| `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY` | Legacy data + auth when not on Laravel auth |
| `VITE_API_URL` | Laravel origin, e.g. `http://127.0.0.1:8000` (no trailing slash) |
| `VITE_USE_LARAVEL_AUTH` | `true` → Sanctum auth in `useAuth`; `false` → Supabase Auth |

### Laravel (`api/.env`)

See `api/.env.example`: `APP_KEY`, DB, `QUEUE_CONNECTION`, mail, `STRIPE_*`, `CLOUDFLARE_*`, Shopify, OpenAI, etc.

**Security:** Never commit production secrets or long-lived JWTs in documentation.

---

## 3. Identity, roles, admin ↔ merchant

### Laravel (`api/`)

- **Roles** (`App\Enums\AppRole`): `admin`, `merchant`, `customer` — stored in `user_roles`.
- **Merchant:** A user with the `merchant` role can access **`/api/v1/merchant/*`** when authenticated. **Stores** belong to an `owner_id` (user UUID). Scoped controllers enforce store ownership / staff access via policies + `TenantAccessService`.
- **Platform admin:** User must satisfy `User::isAdmin()` (has `admin` role). Routes under **`/api/v1/admin/*`** use middleware `auth:sanctum` + **`admin`** (`EnsureUserIsAdmin`).
- **Impersonation (admin → merchant session):**  
  `POST /api/v1/admin/users/{user}/impersonate` — returns a Sanctum token for the **target** user (not admins, not self). Used from Next admin UI; Vite does not implement the banner/return flow yet.
- **Register admin for testing:** `POST /api/v1/auth/register` with JSON body including `"role": "admin"` (plus `name`, `email`, `password`, `password_confirmation`).

### Vite admin vs merchant UI

- **Merchant entry:** `/merchant/auth` → dashboard `/dashboard` (nested routes in `Dashboard.tsx`).
- **Admin entry:** `/admin/auth` → `/admin` (shell in `AdminDashboard.tsx`).
- With **`VITE_USE_LARAVEL_AUTH=true`**, admin login uses Laravel; **role check** uses `user.user_metadata.laravel_roles` from the adapted user (see `adaptLaravelUser.ts`). Merchant flows use the same token for `GET /api/v1/merchant/stores`, etc.

### Supabase (legacy)

- **Auth** still used when `VITE_USE_LARAVEL_AUTH` is false.  
- **`user_roles`** table in Supabase backs legacy admin checks in some panels (`AdminAuth.tsx` queries Supabase when not on Laravel auth).

---

## 4. Current Laravel API (`/api/v1`)

Base URL = `VITE_API_URL` + `/api/v1`. **Bearer:** `Authorization: Bearer <sanctum_plain_text_token>` (except public storefront routes).

### 4.1 Public / auth

| Method | Path | Notes |
|--------|------|--------|
| GET | `/health` | Liveness |
| POST | `/auth/register` | Optional `"role": "admin"` |
| POST | `/auth/login` | |
| GET | `/auth/user` | Sanctum |
| POST | `/auth/logout` | Sanctum |
| GET | `/customer/orders` | Buyer orders (linked customer) |
| POST | `/webhooks/stripe` | Stripe webhook |

### 4.2 Merchant (`auth:sanctum`, prefix `merchant/`)

Nested on **`stores/{store}`** (UUID store). Examples:

| Area | Pattern |
|------|---------|
| Stores | `GET|POST /merchant/stores`, `GET|PATCH|DELETE /merchant/stores/{store}` |
| Domain | `GET|POST|DELETE .../domain`, `POST .../verify-dns`, `POST .../refresh-cloudflare` |
| Shopify | `.../shopify/integration`, `verify`, `sync`, `imports`, … |
| AI | `POST .../ai/product-content` |
| Homepage | `GET|PUT .../homepage` |
| Catalog | `apiResource` **products**, **categories**, **products.variants** |
| Ops | **customers** (index/show), **discounts**, **shipping-methods**, **cms-pages**, **webhooks** CRUD |
| Orders | `GET .../orders`, `GET|PATCH .../orders/{order}` |

Full detail: `api/routes/api.php` lines 55–94.

### 4.3 Storefront (public, prefix `storefront/`)

| Method | Path | Notes |
|--------|------|--------|
| GET | `/storefront/stores/{slug}` | Public store payload |
| GET | `.../categories`, `.../products`, `.../products/{productSlug}` | |
| GET | `.../pages`, `.../pages/{pageSlug}` | CMS |
| POST | `.../discounts/validate` | |
| POST | `.../checkout/calculate` | |
| POST | `.../checkout/orders` | `optional.sanctum` |
| POST | `.../checkout/orders/{order}/payment-intent` | Stripe |
| GET | `.../orders/by-email` | Email-gated |
| GET | `.../orders/track/{orderNumber}` | Email-gated |
| POST | `.../abandoned-carts` | |

### 4.4 Platform admin (`auth:sanctum` + `admin`, prefix `admin/`)

| Method | Path |
|--------|------|
| GET | `/overview` |
| GET | `/stores`, `/stores/{store}`, `PATCH /stores/{store}` |
| GET | `/users`, `/users/{user}`, `PATCH /users/{user}/roles`, `POST /users/{user}/impersonate` |
| GET | `/analytics/summary`, `/analytics/cohorts`, `/analytics/orders-timeseries` |
| GET | `/orders`, `/orders/{order}`, `PATCH /orders/{order}` |
| GET | `/activity` |
| GET | `/platform-settings`, `PATCH /platform-settings` |
| GET | `/subscription-invoices`, `POST`, `GET|PATCH .../{subscription_invoice}` |
| POST | `/communications/broadcast` |
| POST | `/demo/seed` |
| GET | `/support-tickets`, `POST`, `GET|PATCH .../{ticket}`, `POST .../replies` |

### 4.5 Scheduled jobs

From `api/routes/console.php`:

- `ProcessAbandonedCartRemindersJob` — **hourly**
- `ecomets:check-low-stock` — **daily 09:00**

Other async work: order emails, webhook delivery, Shopify sync, AI jobs — see `api/app/Jobs/`.

---

## 5. Supabase Edge Functions → Laravel status

Functions live in `supabase/functions/` (excluding `_shared/`).

| Function | Purpose | Laravel / jobs equivalent |
|----------|---------|---------------------------|
| `calculate-checkout` | Server totals | **Done** — `CalculateCheckoutController` + service |
| `send-order-email` | Order confirmation | **Done** — `OrderConfirmationMail` + queue |
| _(merchant order status change)_ | Customer status email | **Done** — `SendOrderStatusUpdatedJob` |
| `dispatch-webhook` | Outbound hooks | **Done** — `FanOutOrderCreatedWebhooksJob`, `DeliverStoreWebhookJob` |
| `check-low-stock` | Digest | **Done** — `ecomets:check-low-stock` command |
| `send-abandoned-cart-email` | Reminders | **Done** — `ProcessAbandonedCartRemindersJob` (uses store settings + `RecordAbandonedCartController`) |
| `verify-domain` | DNS | **Done** — domain verify-dns on merchant domain routes |
| `manage-custom-hostname` | Cloudflare | **Done** — `StoreDomainProvisioner` + refresh when `CLOUDFLARE_*` set |
| `shopify-sync` | Import | **Done** — `SyncShopifyProductsJob` + merchant Shopify routes |
| `generate-product-content` | AI copy | **Done** — `POST .../ai/product-content`, jobs + usage logs |
| `send-admin-broadcast` | Platform email | **Done** — `POST /admin/communications/broadcast` |
| `seed-demo-data` / `create-demo-users` | Demo | **Partial** — `POST /admin/demo/seed` (Laravel); full Edge parity not required |
| `get-all-users`, `delete-user`, `invite-admin` | Admin ops | **Partial** — Laravel admin users + roles; delete-user not exposed same way in Vite |
| `send-contact-email` | Contact form | **Not done** in Laravel (Vite contact still legacy) |
| `send-subscription-email` | Sub emails | **Not done** (subscriptions engine partial) |
| `send-newsletter-broadcast` | Newsletter | **Not done** (merchant newsletter UI still Supabase-era) |
| `generate-content`, `generate-section-content`, `generate-section-image`, `generate-homepage` | AI | **Not done** / partial vs product AI path |
| `ai-execute` | Central AI | **Partial** — governance for product AI only |
| `ai-suggest-reply`, `ai-chat-reply`, `ai-recommendations` | AI | **Not done** |

---

## 6. Vite (`src/`) — integrated with Laravel today

These paths **call Laravel HTTP JSON** when `VITE_USE_LARAVEL_AUTH=true` and `VITE_API_URL` is set (token in `localStorage` key `ecomets_laravel_sanctum_token` via `laravelApi.ts`).

| File / area | Laravel usage |
|-------------|----------------|
| `hooks/useAuth.tsx` | Login, register, logout, bootstrap `GET /auth/user` |
| `hooks/useStore.ts` | `GET /merchant/stores`, `GET /merchant/stores/{id}` |
| `pages/auth/MerchantAuth.tsx` | Auth + `POST /merchant/stores` after signup |
| `pages/auth/AdminAuth.tsx` | Admin role gate via `laravel_roles` in metadata |
| `components/admin/panels/AdminUsersPanel.tsx` | `GET /admin/users`; some actions toast “not wired” |
| `components/admin/panels/AdminCommunicationsPanel.tsx` | `GET /admin/users`, `POST /admin/communications/broadcast` |
| `components/admin/AdminUserManagement.tsx` | Admin check + `GET /admin/users` list path |
| `lib/laravelApi.ts`, `laravelAuth.ts`, `laravelTypes.ts`, `adaptLaravelUser.ts` | Client infrastructure |
| `lib/merchantLaravelCatalog.ts` | Helpers for products/categories/variants (use as screens migrate) |

**Not yet wired from Vite UI:** Most of `ProductList`, `CategoryList`, `ProductForm`, orders, customers, storefront checkout, cart — they still use **`supabase.from` / Storage / `functions.invoke`**.

---

## 7. Vite routes — integration status (high level)

Defined in `src/App.tsx`. **Default assumption:** data layer = **Supabase** unless the screen is listed in §6.

| Route pattern | Screen | Data source today |
|---------------|--------|-------------------|
| `/`, `/select-plan`, `/contact`, `/instagram-to-website`, `/docs/ecomets-documentation` | Marketing / docs | Supabase or static |
| `/merchant/auth` | Merchant auth | Laravel **or** Supabase (flag) |
| `/admin/auth` | Admin auth | Laravel **or** Supabase role check |
| `/dashboard`, `/dashboard/*` | Merchant dashboard | **Mostly Supabase** (store list may be Laravel if flag on) |
| `/admin`, `/admin/*` | Platform admin | **Mixed** — panels above use Laravel when flagged; rest Supabase |
| `/store/:slug/*` | Storefront | **Supabase** |
| `/track-order` | Global track | Supabase |

**Nested merchant routes** (inside `Dashboard.tsx`): products, categories, orders, settings, themes, page builder, etc. — **Supabase** until each module is ported to `laravelApiJson` / `merchantLaravelCatalog`.

---

## 8. Optional Next.js client (`web/`)

- Env: `NEXT_PUBLIC_API_URL` (or project equivalent).  
- Exercises the same Laravel routes with App Router pages under `/merchant/*`, `/store/*`, `/admin/*`.  
- Does **not** replace `src/` for product UX unless you explicitly standardize on Next.

---

## 9. Backend capability checklist (Laravel)

The following exist in **`api/`** with tests/features per historical slices (orders, checkout, CMS, webhooks, abandoned cart, low stock, domain, Shopify, AI product, themes, homepage sections, Stripe PI + webhook, full admin surface in §4.4).

**Still weak or missing at API level:** Full Stripe **subscription** billing + customer portal, realtime **WebSocket admin chat**, some **Edge**-only email flows (contact, newsletter), deep **AI** template systems, many **secondary** merchant dashboards (inventory UI, price rules, labels, staff, …) — implement as needed or keep on Supabase until replaced.

---

## 10. Local verification

```bash
cd api && php artisan test
npm run build          # Vite, repo root
# optional:
cd web && npm run build
```

---

## 11. Test users (do not commit real passwords)

- **Laravel:** Create users with `POST /api/v1/auth/register`; add `"role": "admin"` for platform admin.  
- **Supabase:** Create users in the Supabase dashboard and assign `user_roles` via SQL if testing legacy mode.  
- Rotate any credentials that were ever pasted into old docs.

---

## 12. Document history

This file **replaces** the previous split docs (`PLATFORM_REFERENCE`, `MIGRATION_PROGRESS`, `FULL_MIGRATION_INVENTORY`, `ROADMAP`, `FEATURES_BY_ROLE`, `BUSINESS_OVERVIEW`, `GO_LIVE_CHECKLIST`, `DEMO_TEST_ACCOUNTS`, `ONBOARDING_SYSTEM`, `PROJECT_REPORT`, etc.). Update **this file only** when the platform changes.

**Go-live ideas** (non-exhaustive): run through merchant signup → store → product → checkout on the stack you deploy; verify queue workers; verify Stripe webhook; check CORS for your Vite origin; database backups on the DB you actually use (Supabase and/or Laravel DB).

---

## Appendix A — Merchant `apiResource` routes (scoped)

Under prefix **`/api/v1/merchant/`**, Laravel registers (for each resource, standard REST verbs on the nested path):

| Resource | Base path |
|----------|-----------|
| Products | `stores/{store}/products` (+ `.../products/{product}`) |
| Categories | `stores/{store}/categories` (+ `.../categories/{category}`) |
| Product variants | `stores/{store}/products/{product}/variants` (+ `.../variants/{variant}`) |
| Customers | `stores/{store}/customers` — **index + show only** |
| Discounts | `stores/{store}/discounts` |
| Shipping methods | `stores/{store}/shipping-methods` |
| CMS pages | `stores/{store}/cms-pages` |
| Webhooks | `stores/{store}/webhooks` |

Use `php artisan route:list --path=api/v1/merchant` for method + URI + controller action names.
