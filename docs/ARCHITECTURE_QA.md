# E-COMETS Architecture (QA & Testing)

This document provides a QA-focused view of the system: test surfaces, dependencies, environments, and coverage expectations.

## 1) QA Scope Overview

### Primary User Journeys
- Merchant sign-up and onboarding.
- Store setup and branding.
- Catalog and inventory management.
- Checkout and order processing.
- Notifications and customer communications.
- Domain setup and verification.

### Secondary Journeys
- Staff invitation and role management.
- CMS/page builder and content publishing.
- Webhooks and external integrations.
- Shopify migration.

## 2) System Components to Test

### Frontend
- SPA routing and navigation.
- Dashboard feature pages.
- Storefront pages and checkout.
- Theme responsiveness across devices.

### Backend
- Supabase Auth flows.
- Database read/write permissions (RLS).
- Storage uploads and access rules.
- Edge function responses and side effects.

### Infrastructure
- Vercel SPA rewrites.
- Cloudflare custom domains and SSL.
- Origin proxy behavior and header forwarding.

## 3) Test Environments

- **Local**: uses slug-based store resolution.
- **Staging**: subdomain and custom domain resolution.
- **Production**: full Cloudflare + Vercel + Supabase setup.

## 4) QA Checklists

The detailed QA checklist is in `docs/QA_CHECKLIST.md`. It covers:

- Store settings (general, branding, SEO, footer, contact).
- Shipping methods (CRUD, presets, checkout).
- Payment methods (CRUD, instructions, upload flows).
- Notification settings (email, WhatsApp, templates, widget).
- Custom domains (validation, DNS, status, redirects).
- Webhooks (CRUD, events, signatures).
- Staff access and plan gating.
- Activity log and filters.
- Subscription manager and usage limits.
- Integration scenarios and edge cases.
- Performance, accessibility, mobile responsiveness.

## 5) Edge Function Test Matrix

### AI & Content
- Input validation, latency, error responses.
- Content correctness and fallback handling.

### Notifications
- Email delivery success; template rendering.
- WhatsApp template placeholders.

### Operational
- Low stock triggers.
- Webhook delivery and retries.
- Shopify import and mapping consistency.

### Domain & Admin
- Domain verification, DNS data accuracy.
- Admin invite flows.

## 6) Risks & Focus Areas

- RLS gaps on tables without policies.
- Public edge functions without auth.
- Domain resolution based on hostname mismatches.
- Email deliverability and rate limits.
- Checkout totals and shipping/payment calculations.

## 7) Regression Strategy (Suggested)

- Smoke test critical flows on every release:
  - Auth, product browsing, checkout, order confirmation.
  - Dashboard settings save and persistence.
- Weekly integration tests for webhooks/domains/notifications.
- Monthly accessibility and performance sweeps.

## 8) QA Acceptance Gates

- All items in `docs/QA_CHECKLIST.md` marked as verified for the release scope.
- Edge function logs show no critical failures.
- Custom domain setup verified on staging.
- No high-severity regressions in checkout or order flow.

