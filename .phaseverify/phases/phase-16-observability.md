# Phase 16: Observability

## Metadata

| Field | Value |
|-------|-------|
| **Phase** | 16 |
| **Name** | Observability |
| **Status** | Mostly Complete |
| **Dependencies** | Phases 01-15 |

## Objectives

1. Error tracking
2. Health monitoring
3. Performance metrics
4. Alerting

## Deliverables

| Item | Location | Purpose |
|------|----------|---------|
| Error Tracker | `apps/web/sentry.client.config.ts`, `apps/web/src/lib/jobs/trigger.ts` | Error monitoring |
| Health Checks | `apps/web/src/app/api/health/route.ts`, `apps/web/src/app/api/ready/route.ts`, `apps/web/src/app/api/live/route.ts` | System health |
| Metrics | `apps/web/src/lib/observability/api-telemetry.ts` | Performance data |

## Verification Checklist

### Area 1: Error Tracking (40% weight)

#### Check 1.1: Error Monitoring Setup

**What to verify:** Error tracker configured

**How to verify:**
```bash
# Check error tracking config
Last Updated: 2026-02-26

ls apps/web/sentry.client.config.ts
```

**Success Criteria:**
- [ ] Error tracker configured
- [ ] DSN/endpoint set
- [ ] Source maps enabled

---

#### Check 1.2: Error Capture

**What to verify:** Errors captured

**How to verify:**
```bash
# Check for error capture code
rg -n "captureException|withApiTelemetry|SENTRY_DSN" apps/web/src
```

**Success Criteria:**
- [ ] API errors captured
- [ ] Client errors captured
- [ ] Context included

---

### Area 2: Health Checks (30% weight)

#### Check 2.1: Health Endpoint

**What to verify:** Health check exists

**How to verify:**
```bash
bun run preflight:web-runtime
# Check health endpoint
curl http://localhost:3000/api/health
```

**Success Criteria:**
- [ ] /health endpoint exists
- [ ] Returns status
- [ ] Checks dependencies

---

#### Check 2.2: Readiness/Liveness

**What to verify:** K8s-style probes

**How to verify:**
```bash
# Check readiness/liveness
curl http://localhost:3000/api/ready
curl http://localhost:3000/api/live
```

**Success Criteria:**
- [ ] Ready endpoint
- [ ] Live endpoint
- [ ] Proper status codes

---

### Area 3: Background Jobs (20% weight)

#### Check 3.1: Job Queue

**What to verify:** Job processing

**How to verify:**
```bash
ls apps/web/src/lib/jobs
```

**Success Criteria:**
- [ ] Job processor exists
- [ ] Jobs defined
- [ ] Retry logic

---

### Area 4: Performance (10% weight)

#### Check 4.1: Performance Tracking

**What to verify:** Metrics collection

**Success Criteria:**
- [ ] Response times tracked
- [ ] Slow queries logged
- [ ] Performance alerts

---

## Parallel Verification Strategy

### Subagent 1: Error Tracking
**Task:** Verify error monitoring
**Files:** `apps/web/sentry.client.config.ts`, `apps/web/src/lib/jobs/trigger.ts`

### Subagent 2: Health Endpoints
**Task:** Verify health checks
**Commands:** `curl /api/health`, `curl /api/ready`, `curl /api/live`

### Subagent 3: Jobs
**Task:** Verify job processing
**Files:** `apps/web/src/lib/jobs/trigger.ts`, `apps/web/src/jobs/`

## Success Criteria Summary

| Area | Weight | Required |
|------|--------|----------|
| Error Tracking | 40% | âœ… PASS |
| Health Checks | 30% | âœ… PASS |
| Background Jobs | 20% | âœ… PASS |
| Performance | 10% | ⚠️ WARNING |

## Common Issues

### Issue: Missing Health Endpoints
**Fix:** Create /health, /ready, /live routes

---

**Template Version:** 1.0




