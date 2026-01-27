# Stress Test Plan: AI Usage & Rate Limits

Last Updated: 2026-01-22

## Overview

This document outlines the stress testing plan for AI usage limits, rate limiting, and cost tracking enforcement.

---

## Test Objectives

1. Verify AI usage limits are enforced per plan
2. Confirm rate limiting prevents abuse
3. Validate cost tracking accuracy
4. Test system behavior under high load

---

## Test Environment

### Infrastructure
- Staging Supabase project
- Isolated test stores
- Mock AI responses (for speed)

### Test Data
- 10 test stores per plan tier
- Pre-seeded AI usage at various levels

---

## Test Scenarios

### TS-AI-001: Usage Limit Enforcement

**Objective**: Verify monthly AI request limits per plan

| Plan | Limit | Test Steps | Expected |
|------|-------|------------|----------|
| Free | 0 | Call AI function | Immediate rejection |
| Grow | 50 | Make 50 calls | Success |
| Grow | 51 | Make 51st call | Rejection with limit message |
| Business | 500 | Make 500 calls | Success |
| Business | 501 | Make 501st call | Rejection |
| Enterprise | ∞ | Make 1000 calls | All succeed |

### TS-AI-002: Usage Counter Accuracy

**Objective**: Verify `increment_ai_usage` function accuracy

```sql
-- Test concurrent increments
DO $$
DECLARE
  i INT;
BEGIN
  FOR i IN 1..100 LOOP
    PERFORM increment_ai_usage('test-store-id');
  END LOOP;
END $$;

-- Verify count = 100
SELECT requests_used FROM ai_usage 
WHERE store_id = 'test-store-id' 
AND month_year = to_char(now(), 'YYYY-MM');
```

**Expected**: Exact count of 100, no race conditions

### TS-AI-003: Monthly Reset

**Objective**: Verify usage resets on month boundary

| Step | Action | Expected |
|------|--------|----------|
| 1 | Set usage to 45/50 on Jan 31 | Usage = 45 |
| 2 | Simulate date = Feb 1 | New row created |
| 3 | Check usage | Usage = 0 |
| 4 | Make AI call | Usage = 1 |

### TS-AI-004: Rate Limiting

**Objective**: Prevent burst abuse

| Test | Requests | Time Window | Expected |
|------|----------|-------------|----------|
| Normal | 10 | 60 seconds | All succeed |
| Burst | 100 | 10 seconds | ~50 succeed, rest rate-limited |
| Sustained | 1000 | 10 minutes | Within limit succeeds |

### TS-AI-005: Cost Tracking

**Objective**: Verify cost calculations are accurate

```typescript
// Test case data
const testCases = [
  { model: 'gpt-4', inputTokens: 1000, outputTokens: 500, expectedCost: 0.045 },
  { model: 'gpt-4-turbo', inputTokens: 1000, outputTokens: 500, expectedCost: 0.02 },
  { model: 'gpt-3.5-turbo', inputTokens: 1000, outputTokens: 500, expectedCost: 0.00175 },
];
```

**Verification**:
```sql
SELECT 
  model,
  SUM(input_tokens) as total_input,
  SUM(output_tokens) as total_output,
  SUM(cost_estimate) as total_cost
FROM ai_execution_log
WHERE store_id = 'test-store-id'
GROUP BY model;
```

---

## Load Testing

### TS-LOAD-001: Concurrent AI Requests

**Tool**: k6 or Artillery

```javascript
// k6 script
import http from 'k6/http';

export const options = {
  stages: [
    { duration: '1m', target: 10 },   // Ramp up
    { duration: '5m', target: 50 },   // Sustained load
    { duration: '2m', target: 100 },  // Peak load
    { duration: '1m', target: 0 },    // Ramp down
  ],
};

export default function () {
  http.post('https://xxx.supabase.co/functions/v1/generate-content', {
    storeId: 'load-test-store',
    type: 'product_description',
    input: { productName: 'Test Product' },
  }, {
    headers: {
      'Authorization': `Bearer ${__ENV.ANON_KEY}`,
    },
  });
}
```

**Metrics to Monitor**:
- Response time p95 < 5s
- Error rate < 1%
- Usage counter accuracy = 100%

### TS-LOAD-002: Database Connection Pool

**Objective**: Verify Supabase handles concurrent connections

| Connections | Duration | Expected |
|-------------|----------|----------|
| 50 | 5 min | No connection errors |
| 100 | 5 min | Possible queuing, no failures |
| 200 | 5 min | Graceful degradation |

### TS-LOAD-003: Edge Function Cold Starts

**Objective**: Measure cold start impact

| Scenario | Expected Cold Start | Warm Response |
|----------|---------------------|---------------|
| First request | < 2s | - |
| After 10min idle | < 2s | - |
| Sustained traffic | - | < 500ms |

---

## Failure Scenarios

### TS-FAIL-001: AI Provider Outage

**Simulation**: Block OpenAI API responses

| Step | Action | Expected |
|------|--------|----------|
| 1 | Block OpenAI endpoint | Edge function returns fallback error |
| 2 | Check error logging | Error logged to ai_execution_log |
| 3 | Usage not incremented | Counter unchanged on failure |
| 4 | Restore OpenAI | Normal operation resumes |

### TS-FAIL-002: Database Unavailable

**Simulation**: Pause Supabase project

| Step | Action | Expected |
|------|--------|----------|
| 1 | Pause database | Edge functions return 503 |
| 2 | Resume database | Traffic resumes normally |
| 3 | Check for data loss | All pre-pause data intact |

### TS-FAIL-003: Plan Upgrade During Request

**Simulation**: Upgrade plan mid-request

| Step | Action | Expected |
|------|--------|----------|
| 1 | Start AI request as Free | Request rejected |
| 2 | Upgrade to Grow | Limits updated |
| 3 | Retry AI request | Request succeeds |
| 4 | Check usage | Counted against new plan |

---

## Performance Benchmarks

### Baseline Metrics

| Metric | Target | Critical |
|--------|--------|----------|
| AI request latency p50 | < 2s | < 5s |
| AI request latency p95 | < 5s | < 10s |
| Usage check latency | < 50ms | < 200ms |
| Cost calculation time | < 10ms | < 50ms |
| Execution log insert | < 100ms | < 500ms |

### Throughput Targets

| Plan | Concurrent Users | Requests/min |
|------|-----------------|--------------|
| Free | 100 | 0 (all rejected) |
| Grow | 500 | 500 |
| Business | 1000 | 2000 |
| Enterprise | 5000 | 10000 |

---

## Test Execution Schedule

| Test Suite | Frequency | Owner |
|------------|-----------|-------|
| Usage Limits | Every release | QA |
| Rate Limiting | Weekly | DevOps |
| Load Testing | Bi-weekly | DevOps |
| Failure Scenarios | Monthly | SRE |
| Cost Tracking | Monthly | Finance |

---

## Reporting

### Test Report Template

```markdown
# AI Stress Test Report - [DATE]

## Summary
- Tests Executed: X
- Passed: X
- Failed: X
- Coverage: X%

## Usage Limits
| Plan | Tested | Result |
|------|--------|--------|

## Rate Limiting
| Scenario | Result | Notes |

## Performance
| Metric | Baseline | Measured | Status |

## Issues Found
1. [Issue description]

## Recommendations
1. [Recommendation]
```

---

## Sign-off

| Role | Name | Date |
|------|------|------|
| QA Lead | | |
| DevOps Lead | | |
| Engineering Lead | | |
