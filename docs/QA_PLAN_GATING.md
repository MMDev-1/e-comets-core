# QA Validation: Plan Gating

Last Updated: 2026-01-22

## Purpose

This document provides test cases for validating that plan-based feature gating works correctly across all subscription tiers.

---

## Test Environment Setup

1. Create test accounts for each plan:
   - `test-free@example.com` → Free plan
   - `test-grow@example.com` → Grow plan
   - `test-business@example.com` → Business plan
   - `test-enterprise@example.com` → Enterprise plan

2. Create test stores for each account

---

## Feature Gating Test Matrix

### AI Features

| Feature | Free | Grow | Business | Enterprise | Test Path |
|---------|------|------|----------|------------|-----------|
| AI Product Descriptions | ❌ | ✅ | ✅ | ✅ | Dashboard → Products → AI Generate |
| AI Homepage Generation | ❌ | ✅ | ✅ | ✅ | Page Builder → AI Generate |
| AI Image Generation | ❌ | ❌ | ✅ | ✅ | Page Builder → Section → AI Image |
| AI Chat Suggestions | ❌ | ✅ | ✅ | ✅ | Dashboard → Support → Chat |

### Store Features

| Feature | Free | Grow | Business | Enterprise | Test Path |
|---------|------|------|----------|------------|-----------|
| Custom Domain | ❌ | ✅ | ✅ | ✅ | Dashboard → Settings → Domain |
| Staff Access | ❌ | ❌ | ✅ | ✅ | Dashboard → Staff |
| Webhooks | ❌ | ❌ | ✅ | ✅ | Dashboard → Webhooks |
| Page Builder | ❌ | ✅ | ✅ | ✅ | Dashboard → Page Builder |
| Price Rules | ❌ | ✅ | ✅ | ✅ | Dashboard → Discounts → Rules |
| API Access | ❌ | ❌ | ❌ | ✅ | Dashboard → API Keys |
| White Label | ❌ | ❌ | ❌ | ✅ | Dashboard → Settings → Branding |

### Usage Limits

| Limit | Free | Grow | Business | Enterprise |
|-------|------|------|----------|------------|
| Products | 10 | 100 | 1000 | Unlimited |
| Stores | 1 | 3 | 10 | Unlimited |
| Staff Members | 0 | 0 | 5 | Unlimited |
| AI Requests/month | 0 | 50 | 500 | Unlimited |
| Page Builder Sections | 5 | 20 | 50 | Unlimited |
| Saved Versions | 1 | 5 | 20 | Unlimited |

---

## Test Cases

### TC-PG-001: Free Plan Feature Lock

**Precondition**: Logged in as Free plan user

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to Products → Create → AI Generate | Lock icon shown, upgrade prompt displayed |
| 2 | Navigate to Settings → Domain | Lock icon shown, upgrade prompt displayed |
| 3 | Navigate to Page Builder | Limited sections (5 max), premium sections locked |
| 4 | Try to add 11th product | Limit reached message, upgrade prompt |

### TC-PG-002: Grow Plan Access

**Precondition**: Logged in as Grow plan user

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to Products → Create → AI Generate | AI generation works |
| 2 | Navigate to Settings → Domain | Domain setup accessible |
| 3 | Navigate to Staff | Lock icon shown (Business feature) |
| 4 | Use AI 51 times in a month | Rate limit message shown |

### TC-PG-003: Business Plan Access

**Precondition**: Logged in as Business plan user

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Navigate to Staff | Staff management accessible |
| 2 | Navigate to Webhooks | Webhook configuration accessible |
| 3 | Navigate to API Keys | Lock icon shown (Enterprise feature) |
| 4 | Add 6th staff member | Limit reached message |

### TC-PG-004: Enterprise Plan Access

**Precondition**: Logged in as Enterprise plan user

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | All features accessible | No lock icons anywhere |
| 2 | No usage limits | "Unlimited" shown for all limits |
| 3 | API Access | Full API key management |
| 4 | White Label | Remove branding options available |

### TC-PG-005: Server-Side Enforcement

**Precondition**: Free plan user with browser dev tools

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Try to bypass UI lock via direct API call | Server returns 403/feature_locked error |
| 2 | Manipulate localStorage plan value | Server rejects, uses DB plan value |
| 3 | Call AI edge function directly | Returns plan gating error |

### TC-PG-006: Plan Upgrade Flow

**Precondition**: Free plan user

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Click any upgrade prompt | Navigates to /dashboard/subscription |
| 2 | Select Grow plan | Payment flow initiated |
| 3 | Complete upgrade | Features immediately unlocked |
| 4 | Return to previously locked feature | Feature now accessible |

### TC-PG-007: Plan Downgrade Handling

**Precondition**: Business plan user with 200 products

| Step | Action | Expected Result |
|------|--------|-----------------|
| 1 | Downgrade to Grow plan | Warning about exceeding limits |
| 2 | Confirm downgrade | Existing products preserved |
| 3 | Try to add new product | Limit reached (over 100) |
| 4 | Delete to under 100, add new | Now allowed |

---

## Automated Test Coverage

### Unit Tests Required
- [ ] `usePlanGating` hook returns correct values per plan
- [ ] `useSubscription` hook calculates limits correctly
- [ ] `PlanGate` component renders lock/unlock correctly
- [ ] `LimitGate` component handles -1 (unlimited) correctly

### Integration Tests Required
- [ ] Edge function rejects gated features for wrong plan
- [ ] AI usage counter increments correctly
- [ ] Plan upgrade updates access immediately
- [ ] RLS policies respect plan-based access

### E2E Tests Required
- [ ] Full flow: Free user → upgrade → access feature
- [ ] Full flow: Exceed limit → upgrade → continue
- [ ] Full flow: Downgrade → handle gracefully

---

## Sign-off

| Tester | Plan Tested | Date | Pass/Fail |
|--------|-------------|------|-----------|
| | Free | | |
| | Grow | | |
| | Business | | |
| | Enterprise | | |

---

## Notes

- AI usage resets on the 1st of each month
- Plan changes take effect immediately
- Existing data is never deleted on downgrade
