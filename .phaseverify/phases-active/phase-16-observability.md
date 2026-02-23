# Phase 16: Observability

## Metadata

| Field | Value |
|-------|-------|
| **Phase** | 16 |
| **Name** | Observability |
| **Status** | [Status] |
| **Dependencies** | [Earlier phases] |

## Objectives

1. Error tracking
2. Health monitoring
3. Performance metrics
4. Alerting

## Deliverables

| Item | Location | Purpose |
|------|----------|---------|
| Error Tracker | [path] | Error monitoring |
| Health Checks | [path] | System health |
| Metrics | [path] | Performance data |

## Verification Checklist

### Area 1: Error Tracking (40% weight)

#### Check 1.1: Error Monitoring Setup

**What to verify:** Error tracker configured

**How to verify:**
```bash
# Check error tracking config
ls [error-config-file]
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
grep -r "captureException\|logError" [source-dir]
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
# Check health endpoint
curl [health-endpoint-url]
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
curl [ready-endpoint-url]
curl [live-endpoint-url]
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
ls [jobs-directory]/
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
**Files:** [error config files]

### Subagent 2: Health Endpoints
**Task:** Verify health checks
**Commands:** [curl commands]

### Subagent 3: Jobs
**Task:** Verify job processing
**Files:** [job files]

## Success Criteria Summary

| Area | Weight | Required |
|------|--------|----------|
| Error Tracking | 40% | ✅ PASS |
| Health Checks | 30% | ✅ PASS |
| Background Jobs | 20% | ✅ PASS |
| Performance | 10% | ⚠️ WARNING |

## Common Issues

### Issue: Missing Health Endpoints
**Fix:** Create /health, /ready, /live routes

---

**Template Version:** 1.0
