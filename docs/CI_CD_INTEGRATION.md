# CI/CD Integration Guide

Last Updated: 2026-01-22

## Overview

This document outlines the CI/CD pipeline requirements to enforce the Engineering Checklist and prevent unapproved changes from reaching production.

---

## Pipeline Stages

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   Commit    │───▶│    Build    │───▶│    Test     │───▶│   Deploy    │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
                         │                   │                   │
                    TypeScript          Unit Tests          Staging
                    ESLint              Integration         Production
                    Build               E2E                 
```

---

## Stage 1: Build Validation

### Required Checks

```yaml
# GitHub Actions example
build:
  runs-on: ubuntu-latest
  steps:
    - uses: actions/checkout@v4
    
    - name: Install dependencies
      run: npm ci
    
    - name: TypeScript check
      run: npx tsc --noEmit
    
    - name: ESLint
      run: npm run lint
    
    - name: Build
      run: npm run build
```

### Blocking Criteria
- ❌ TypeScript errors
- ❌ ESLint errors (warnings allowed)
- ❌ Build failures

---

## Stage 2: Automated Testing

### Test Suites

```yaml
test:
  runs-on: ubuntu-latest
  needs: build
  steps:
    - name: Unit Tests
      run: npm run test:unit
    
    - name: Integration Tests
      run: npm run test:integration
      env:
        SUPABASE_URL: ${{ secrets.TEST_SUPABASE_URL }}
        SUPABASE_KEY: ${{ secrets.TEST_SUPABASE_KEY }}
    
    - name: E2E Tests
      run: npm run test:e2e
```

### Coverage Requirements
- Minimum 70% line coverage
- All critical paths covered:
  - Authentication flow
  - Checkout flow
  - AI execution path

---

## Stage 3: Security Scans

### Database Security

```yaml
security:
  runs-on: ubuntu-latest
  needs: test
  steps:
    - name: RLS Policy Audit
      run: |
        # Query for tables without RLS
        npx supabase db lint
    
    - name: Check for anon exposure
      run: |
        # Custom script to verify sensitive tables
        node scripts/audit-rls.js
```

### Dependency Scanning

```yaml
    - name: Dependency audit
      run: npm audit --audit-level=high
    
    - name: Secret scanning
      uses: trufflesecurity/trufflehog@main
```

---

## Stage 4: Engineering Checklist Enforcement

### PR Template Integration

Create `.github/PULL_REQUEST_TEMPLATE.md`:

```markdown
## RFC Reference
- RFC ID: RFC-
- Approved by: @

## Checklist

### Security
- [ ] RLS policies added for new tables
- [ ] Anonymous access denied on sensitive tables
- [ ] No credentials in code

### AI Governance
- [ ] AI calls use centralized gateway
- [ ] Prompt template in database
- [ ] Executions logged

### Activity Logging
- [ ] CRUD operations logged
- [ ] Actor and entity captured

### Plan Gating
- [ ] Feature flags checked server-side
- [ ] Limits enforced

### Backend Authority
- [ ] Prices validated server-side
- [ ] Stock checked before order

### Testing
- [ ] Unit tests added
- [ ] Manual QA completed
```

### Automated Checklist Validation

```yaml
checklist:
  runs-on: ubuntu-latest
  steps:
    - name: Validate RFC Reference
      run: |
        # Check PR description for RFC ID
        if ! grep -q "RFC-[0-9]" "$PR_BODY"; then
          echo "❌ RFC ID required"
          exit 1
        fi
    
    - name: Validate Checklist Completion
      run: |
        # Check all required items are checked
        UNCHECKED=$(grep -c "\- \[ \]" "$PR_BODY" || true)
        if [ "$UNCHECKED" -gt 0 ]; then
          echo "❌ $UNCHECKED checklist items incomplete"
          exit 1
        fi
```

---

## Stage 5: Deployment

### Staging Deployment

```yaml
deploy-staging:
  runs-on: ubuntu-latest
  needs: [test, security, checklist]
  if: github.ref == 'refs/heads/develop'
  steps:
    - name: Deploy to Vercel Preview
      run: vercel deploy --prebuilt
    
    - name: Deploy Edge Functions
      run: npx supabase functions deploy --project-ref $PROJECT_REF
```

### Production Deployment

```yaml
deploy-production:
  runs-on: ubuntu-latest
  needs: deploy-staging
  if: github.ref == 'refs/heads/main'
  environment: production
  steps:
    - name: Require approval
      uses: trstringer/manual-approval@v1
      with:
        approvers: tech-lead,security-team
    
    - name: Deploy to Vercel Production
      run: vercel deploy --prod
    
    - name: Run smoke tests
      run: npm run test:smoke
```

---

## Branch Protection Rules

### Main Branch
- ✅ Require pull request reviews (2 approvers)
- ✅ Require status checks to pass
- ✅ Require linear history
- ✅ Include administrators
- ✅ Require signed commits

### Required Status Checks
- `build`
- `test`
- `security`
- `checklist`

---

## Rollback Procedure

### Automatic Rollback Triggers
- 5xx error rate > 5% for 5 minutes
- Checkout success rate < 95%
- Edge function timeout rate > 10%

### Rollback Steps
1. Revert deployment in Vercel dashboard
2. Rollback database migration if needed:
   ```bash
   npx supabase migration repair --status reverted <migration_id>
   ```
3. Notify on-call team
4. Create incident report

---

## Monitoring Integration

### Health Checks

```yaml
post-deploy:
  steps:
    - name: Health check
      run: |
        curl -f https://e-comets.com/health || exit 1
        curl -f https://e-comets.com/api/health || exit 1
    
    - name: Edge function check
      run: |
        curl -f https://xxx.supabase.co/functions/v1/calculate-checkout \
          -H "Authorization: Bearer $ANON_KEY" \
          -d '{"storeId":"test"}' || exit 1
```

### Alerting
- PagerDuty integration for critical failures
- Slack notifications for deployment status
- Email summary for daily metrics

---

## Environment Variables

### Required Secrets (GitHub)

| Secret | Description | Environments |
|--------|-------------|--------------|
| `SUPABASE_URL` | Supabase project URL | staging, production |
| `SUPABASE_SERVICE_KEY` | Service role key | staging, production |
| `VERCEL_TOKEN` | Vercel API token | all |
| `VERCEL_ORG_ID` | Vercel organization | all |
| `VERCEL_PROJECT_ID` | Vercel project | all |

---

## Compliance Matrix

| Requirement | Enforcement | Stage |
|-------------|-------------|-------|
| TypeScript strict | Build fails | Build |
| ESLint rules | Build fails | Build |
| Unit test coverage | Test fails < 70% | Test |
| RLS on new tables | Security scan | Security |
| No exposed secrets | Trufflehog scan | Security |
| RFC reference | PR template check | Checklist |
| Checklist complete | PR validation | Checklist |
| 2 approvals | Branch protection | Deploy |
| Smoke tests pass | Post-deploy | Deploy |

---

## Implementation Checklist

- [ ] Set up GitHub Actions workflows
- [ ] Configure branch protection rules
- [ ] Add PR template
- [ ] Set up Vercel project
- [ ] Configure environment secrets
- [ ] Set up monitoring/alerting
- [ ] Document rollback procedures
- [ ] Train team on process
