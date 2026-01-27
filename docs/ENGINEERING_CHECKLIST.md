# Engineering Checklist Template

## Pre-Merge Checklist

Every pull request MUST complete this checklist before merging.

---

### RFC Reference
- [ ] **RFC ID**: `RFC-XXXX` _(Required for all features and significant changes)_
- [ ] RFC approved by: `@reviewer`
- [ ] RFC date: `YYYY-MM-DD`

---

### Security Checklist

#### Row-Level Security (RLS)
- [ ] All new tables have RLS enabled
- [ ] SELECT policies are appropriate for the data sensitivity
- [ ] INSERT policies validate `auth.uid()` for user-scoped data
- [ ] UPDATE policies prevent cross-tenant access
- [ ] DELETE policies are restrictive by default
- [ ] Anonymous access is explicitly denied on sensitive tables
- [ ] No overly permissive policies (e.g., `USING (true)` on INSERT/UPDATE/DELETE)

#### Edge Functions Security
- [ ] JWT verification enabled for authenticated endpoints
- [ ] Service role key not exposed to client
- [ ] Input validation on all parameters
- [ ] Rate limiting considered for public endpoints
- [ ] Error messages don't leak internal details

#### Data Protection
- [ ] No PII logged without masking
- [ ] Sensitive data encrypted at rest (if applicable)
- [ ] No credentials stored in code

---

### AI Governance Checklist

- [ ] AI calls go through `ai-execute` centralized function
- [ ] Prompt template created in `ai_prompt_templates` table
- [ ] Output validators defined for structured responses
- [ ] Execution logged to `ai_execution_log`
- [ ] AI usage tracked for billing/limits
- [ ] Forbidden words checked against store context
- [ ] No inline prompts in frontend code

---

### Activity Logging Checklist

- [ ] Create/Update/Delete operations logged to `activity_log`
- [ ] Actor ID captured from `auth.uid()`
- [ ] Entity type and ID recorded
- [ ] Metadata includes relevant change details
- [ ] Sensitive data excluded from logs

---

### Plan Gating Checklist

- [ ] Feature checked against `feature_flags` table
- [ ] Plan limits enforced server-side
- [ ] Upgrade prompts shown for gated features
- [ ] No client-side bypasses possible

---

### Backend Authority Checklist

- [ ] Prices calculated server-side (not trusted from client)
- [ ] Stock validated before order creation
- [ ] Discount codes validated via `validate_discount_code`
- [ ] Shipping costs from database, not client
- [ ] Totals recalculated on backend

---

### Code Quality Checklist

- [ ] TypeScript strict mode passes
- [ ] No `any` types without justification
- [ ] Error boundaries for React components
- [ ] Loading and error states handled
- [ ] Edge cases tested
- [ ] Mobile responsive
- [ ] Accessibility reviewed (a11y)

---

### Testing Checklist

- [ ] Unit tests for utility functions
- [ ] Integration tests for API endpoints
- [ ] Manual QA on staging environment
- [ ] Cross-browser testing completed
- [ ] Mobile device testing completed

---

### Documentation Checklist

- [ ] README updated if needed
- [ ] API documentation updated
- [ ] Migration notes for breaking changes
- [ ] Changelog entry added

---

### Performance Checklist

- [ ] No N+1 queries
- [ ] Database indexes for frequent queries
- [ ] Images optimized and lazy loaded
- [ ] Bundle size impact reviewed
- [ ] Edge function execution time <10s

---

## Sign-off

| Role | Name | Date | Signature |
|------|------|------|-----------|
| Author | | | |
| Reviewer | | | |
| Security | | | |
| QA | | | |

---

## Notes

_Add any additional context, known issues, or follow-up items here._
