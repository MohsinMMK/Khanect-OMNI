# Production Cutover Runbook: Web-Vite Migration

> **STATUS: COMPLETE** — Cutover executed 2026-04-23. Web-vite is the sole production web surface at `omni.khanect.com`. Staging environment has been fully decommissioned. This document is retained as historical reference.

**Purpose:** Execute the production cutover from Next.js web to TanStack Start web-vite  
**Domain:** omni.khanect.com  
**Rollback Time:** < 2 minutes  
**Downtime Window:** Zero-downtime (rolling update)

---

## Pre-Cutover Checklist

Execute these steps before triggering production deployment:

### 1. Verify Staging Validation

```bash
# Run verification script against staging
./scripts/verify-web-vite-deployment.sh staging
```

Expected: All checks pass (exit code 0)

### 2. Note Staging Image SHA

From the last staging deployment, note the image tag (Git SHA):

```bash
# Get current staging image tag
kubectl -n apps-staging get deployment web-vite -o jsonpath='{.spec.template.spec.containers[0].image}'
```

Record this SHA for production deployment.

### 3. Sync Production Secrets

Ensure production environment variables are synced to K8s secrets:

```bash
# Trigger environment sync workflow
gh workflow run sync-web-vite-env.yaml -f environment=production
```

Verify secrets exist:

```bash
kubectl -n apps-production get secret web-vite-env
```

### 4. Verify Database Compatibility

Confirm no breaking schema changes:

- [ ] Database migrations are backward-compatible
- [ ] No schema changes that would break existing web
- [ ] Rollback wouldn't require data migration

### 5. Prepare Rollback Plan

Document current production web image (in case rollback needed):

```bash
kubectl -n apps-production get deployment web -o jsonpath='{.spec.template.spec.containers[0].image}'
```

### Auth Compatibility Verification

Before cutover, verify auth compatibility:

```bash
# Run automated auth checks
./scripts/verify-auth-compatibility.sh staging

# If all pass, proceed. If failures, investigate before cutover.
```

**Manual auth verification:**
- [ ] Login with test account works
- [ ] Session persists across navigation
- [ ] All persona routes accessible with appropriate roles
- [ ] Logout clears session

---

## Production Deployment Steps

### Step 1: Trigger Production Deploy

```bash
# Deploy using the validated staging SHA
gh workflow run deploy-web-vite-production.yaml -f image_tag=<STAGING_SHA>
```

Monitor the workflow in GitHub Actions.

### Step 2: Monitor Rollout

Watch deployment progress:

```bash
# Watch rollout status
kubectl -n apps-production rollout status deployment/web-vite --timeout=300s

# Watch pods
kubectl -n apps-production get pods -l app=web-vite -w
```

### Step 3: Run Verification

Once rollout completes, run verification:

```bash
./scripts/verify-web-vite-deployment.sh production
```

Expected: All checks pass

### Step 4: Post-Deploy Verification

#### Auth Smoke Tests (First 2 minutes)

- [ ] Login works with production credentials
- [ ] Session cookie set correctly
- [ ] Authenticated routes accessible
- [ ] No auth errors in browser console

If any auth issues detected, execute immediate rollback:
```bash
./infra/k8s/web-vite/overlays/production/blue-green-cutover.sh rollback
```

#### General Verification

Verify external accessibility:

```bash
# Health check
curl -s https://omni.khanect.com/api/health

# Expected: {"status":"ok","service":"web-vite","timestamp":"..."}
```

Manual verification:
- [ ] https://omni.khanect.com loads
- [ ] Login page renders correctly
- [ ] Authentication flow works
- [ ] Dashboard loads data
- [ ] Key user journeys functional

### Step 5: Monitor for Issues

Watch logs during observation period:

```bash
kubectl -n apps-production logs -l app=web-vite -f
```

Check for:
- Error spikes
- High memory/CPU usage
- Failed requests
- Authentication issues

### Step 6: 30-Minute Observation

Monitor the following for 30 minutes:

| Metric | Target | Check |
|--------|--------|-------|
| Pod restarts | 0 | `kubectl -n apps-production get pods -l app=web-vite` |
| Error rate | < 1% | Check application logs |
| Response time | < 500ms | Health endpoint timing |
| Memory usage | < 512Mi | `kubectl top pod -l app=web-vite` |

---

## Rollback Procedure

If critical issues are detected:

### Immediate Rollback

```bash
# Rollback to previous revision
kubectl -n apps-production rollout undo deployment/web-vite

# Wait for rollback to complete
kubectl -n apps-production rollout status deployment/web-vite --timeout=120s

# Verify rollback
kubectl -n apps-production get pods -l app=web-vite
```

### Verify Rollback Success

```bash
# Check previous web deployment is running
kubectl -n apps-production get deployment web

# Verify site loads
curl -s https://omni.khanect.com
```

### Document Issue

Create incident record:
- What failed
- Error messages/logs
- Time to detection
- Rollback duration

---

## Communication Plan

### Before Cutover
- Notify team of planned deployment window
- Confirm no conflicting deployments
- Have rollback command ready

### After Successful Deploy
- Announce deployment complete
- Share any notable changes
- Monitor #alerts channel

### If Rollback Required
- Announce rollback in progress
- Notify stakeholders of delay
- Schedule follow-up for fix deployment

---

## Troubleshooting

### Issue: Pods stuck in Pending

```bash
# Check events
kubectl -n apps-production get events --sort-by='.lastTimestamp'

# Check resource constraints
kubectl -n apps-production describe pod <pod-name>
```

Common causes:
- Insufficient cluster resources
- Image pull failures
- Missing secrets/configmaps

### Issue: Health Checks Failing

```bash
# Check pod logs
kubectl -n apps-production logs -l app=web-vite --tail=50

# Port-forward and test locally
kubectl -n apps-production port-forward svc/web-vite 8888:80
curl http://localhost:8888/api/health
curl http://localhost:8888/api/ready
```

### Issue: Ingress Not Routing

```bash
# Check ingress status
kubectl -n apps-production get ingress web-vite

# Check ingress controller logs
kubectl -n ingress-nginx logs -l app.kubernetes.io/name=ingress-nginx
```

---

## Success Criteria

Deployment is considered successful when:

1. ✅ `verify-web-vite-deployment.sh production` passes
2. ✅ https://omni.khanect.com serves web-vite (not old web)
3. ✅ All smoke tests pass (login, navigation, data loading)
4. ✅ 30-minute observation period completes without critical issues
5. ✅ No rollback required

---

## Post-Cutover Cleanup

After successful 30-minute observation:

1. Update documentation references from old web to web-vite
2. Archive old web deployment manifests (if applicable)
3. Update monitoring dashboards
4. Schedule removal of old web resources (future task)

## Blue/Green Deployment (Zero-Downtime Cutover)

### Overview

The production deployment supports blue/green cutover to minimize risk:
- **BLUE**: Existing Next.js web application (current production)
- **GREEN**: New TanStack Start web-vite application (new)

### Prerequisites

1. Both BLUE and GREEN deployments must be running
2. GREEN (web-vite) must pass all health checks
3. Database schema is backward-compatible
4. Session store is shared (if applicable)

### Cutover Procedure

#### Option A: Instant Switch (Blue/Green)

```bash
# 1. Check current status
./infra/k8s/web-vite/overlays/production/blue-green-cutover.sh status

# 2. Verify GREEN health
./infra/k8s/web-vite/overlays/production/blue-green-cutover.sh green

# 3. Monitor for 5-10 minutes
kubectl -n apps-production logs -l app=web-vite --tail=100 -f

# 4. If issues occur, instant rollback:
./infra/k8s/web-vite/overlays/production/blue-green-cutover.sh rollback
```

#### Option B: Canary Deployment (10% Traffic)

```bash
# 1. Enable canary ingress
kubectl -n apps-production apply -f infra/k8s/web-vite/overlays/production/canary-ingress.yaml

# 2. Monitor error rates for 15-30 minutes
# Check: 5xx errors, latency, session failures

# 3. Increase canary weight to 50%
kubectl -n apps-production annotate ingress web-vite-canary \
  nginx.ingress.kubernetes.io/canary-weight="50"

# 4. Full cutover - remove canary, update main ingress
kubectl -n apps-production delete ingress web-vite-canary
./infra/k8s/web-vite/overlays/production/blue-green-cutover.sh green
```

### Rollback Procedures

#### Instant Rollback (within 5 minutes)

```bash
./infra/k8s/web-vite/overlays/production/blue-green-cutover.sh rollback
```

Traffic immediately returns to BLUE (existing web).

#### Post-Cutover Rollback (after green confirmed)

If web-vite has been running successfully but issues are discovered later:

```bash
# 1. Scale web-vite to 0 (quick traffic stop)
kubectl -n apps-production scale deployment web-vite --replicas=0

# 2. Switch ingress back to BLUE
./infra/k8s/web-vite/overlays/production/blue-green-cutover.sh blue

# 3. Investigate and fix web-vite issues
# 4. Re-deploy and cutover again when ready
```

### Verification After Cutover

Run full verification suite:

```bash
./scripts/verify-web-vite-deployment.sh production
```

Check specifically:
- [ ] Login flow works
- [ ] Session persistence across requests
- [ ] All persona dashboards load (admin, provider, facilities, fulfillment)
- [ ] API calls succeed
- [ ] No 5xx errors in logs
- [ ] Latency < 500ms p95

### Post-Cutover Monitoring (First Hour)

1. **0-5 minutes**: Watch logs continuously
2. **5-15 minutes**: Check error rates, verify auth flows
3. **15-30 minutes**: Test key user journeys
4. **30-60 minutes**: Monitor metrics, confirm stability

---

**Last Updated:** 2026-03-29  
**Owner:** Platform Team  
**Review Schedule:** Before each production deployment
