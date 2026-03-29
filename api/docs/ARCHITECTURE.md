# E-COMETS Laravel API — architecture

## Principles

- **UUID primary keys** on `users` and all domain tables (Supabase parity, safe public IDs).
- **No Postgres RLS** — authorization lives in **Laravel Policies** + `TenantAccessService` (explicit, testable).
- **Thin controllers** — `authorize()` + delegate to **FormRequest** (validation) and **Actions** (use cases). Controllers do not embed validation arrays or business rules.
- **Actions** — one class per write-side / multi-step use case (`execute(...)`), calling **Services** for reusable domain logic (e.g. checkout calculation, discount validation).
- **API Resources** — every HTTP JSON body uses a **JsonResource** (or `Resource::collection`) so response shapes stay stable for Next.js. Default Laravel wrap is **`data`** for model resources. Payloads that must mirror legacy Edge Functions (flat `{ valid, … }`, auth `{ user, token }`) set **`public static $wrap = null`** on that resource class.
- **Versioned routes** under `/api/v1`.

## Layout

| Area | Path |
|------|------|
| HTTP (V1) | `app/Http/Controllers/Api/V1/{Auth,Merchant,Storefront,Checkout,Admin}/` + `CustomerOrderController.php` |
| HTTP middleware | `app/Http/Middleware/` (e.g. `OptionalSanctumAuthentication` for guest-or-auth storefront checkout) |
| Controller shared traits | `app/Http/Controllers/Concerns/` (e.g. `AssertMerchantStoreScope` for nested store scoping + 404) |
| Form requests | `app/Http/Requests/{Auth,Merchant,Storefront}/` |
| Resources | `app/Http/Resources/` |
| Domain models | `app/Models/` (+ `Concerns/EcometsModel` for UUID base) |
| Policies | `app/Policies/` |
| Application actions | `app/Actions/{Auth,Catalog,Checkout,Merchant,Store,Storefront}/` — use-case `execute` methods |
| Domain services | `app/Services/{Tenancy,Billing,Checkout}/` |
| Enums | `app/Enums/` (mirror former Postgres enums as PHP backed enums) |
| Observers | `app/Observers/` (`User` → auto `Profile`) |
| Migrations | `database/migrations/2026_03_20_1*` (schema ported from Supabase) |

## Multi-tenancy

- **Store owner**: `stores.owner_id` → `users.id`.
- **Staff**: `user_store_access` with `access_level` `view` | `edit` | `admin`.
- **Platform admin**: `user_roles.role = admin`.

`TenantAccessService` centralizes checks used by policies so rules are not duplicated across controllers.

## Platform admin

- **Middleware:** `EnsureUserIsAdmin` on the `/api/v1/admin/*` route group (Sanctum + `user_roles.role = admin`).
- **Controllers:** `App\Http\Controllers\Api\V1\Admin\*` — overview, stores, users, analytics, orders (list/show/**PATCH** status via shared `UpdateMerchantOrderAction`), subscription invoices (read), activity, platform settings (whitelist), impersonation.
- **Audit:** `App\Services\Platform\PlatformAuditLogger` → `platform_audit_events` (e.g. store moderation, settings changes, impersonation). Extend the logger when adding sensitive admin writes.

## Billing / plans

`PlanLimitsService` replaces the SQL function `get_plan_limits`. `CreateStoreAction` enforces `max_stores` per plan.

## Checkout

- `DiscountCodeValidationService` + `ValidateDiscountCodeAction` + `DiscountCodeValidationResource` — RPC `validate_discount_code` parity.
- `CheckoutCalculationService` + `CalculateCheckoutAction` + `CheckoutCalculationResource` — Edge Function `calculate-checkout` parity (`POST .../checkout/calculate`).
- `PlaceOrderAction` + `PlaceOrderRequest` + `OrderResource` — `POST .../checkout/orders` (with `optional.sanctum` middleware) persists orders, uses `checkout_sessions` when `idempotency_key` is sent, links `customers.user_id` when a valid Bearer token is present.
- `OrderPolicy` + `Merchant\OrderController` — list/show/patch order status for a store; `UpdateMerchantOrderAction` appends `order_status_history` and dispatches **`SendOrderStatusUpdatedJob`** (queued email to the customer when status actually changes).
- `CustomerOrderController` — `GET /customer/orders` for authenticated users linked to customers.

## Database

- **Local default**: SQLite (fast CI).
- **Production**: PostgreSQL recommended; on Postgres a `stores_public` view is created in the last migration. On SQLite the view is skipped — use `Store` queries with `where('is_active', true)` (already done in storefront controllers).

## Extending

1. Add migration → model (`extends EcometsModel`) → policy → **`FormRequest`** (validation) → **`Action`** (writes / non-trivial reads) → **`JsonResource`** → thin controller (`authorize` + delegate) → route in `routes/api.php`.
2. Side effects (email, webhooks, AI) → `Job` + queue, not request cycle.
