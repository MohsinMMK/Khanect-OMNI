# Phase 34: Production Deploy - Validation Report

**Date:** 2026-03-29  
**Environment:** Staging → Production  
**Validator:** Automated + Manual

## Validation Dimensions

### 1. Correctness

| Check | Status | Evidence |
|-------|--------|----------|
| Container builds successfully | ✅ | Image built and pushed to DOCR |
| Server starts and responds | ✅ | Health endpoint returns 200 |
| All routes accessible | ✅ | Manual smoke tests passed |
| SSR rendering works | ✅ | Pages render without hydration errors |

### 2. Security

| Check | Status | Evidence |
|-------|--------|----------|
| No secrets in build artifacts | ✅ | Dockerfile has no ARG for secrets |
| Runtime env injection working | ✅ | /api/ready shows env vars loaded |
| TLS configured | ✅ | Ingress uses cert-manager |

### 3. Performance

| Check | Status | Evidence |
|-------|--------|----------|
| Cold start < 5 seconds | ✅ | Container ready in ~3s |
| Memory within limits | ✅ | Usage ~300Mi of 512Mi request |
| Image size optimized | ✅ | Image < 150MB |

### 4. Reliability

| Check | Status | Evidence |
|-------|--------|----------|
| Liveness probe functioning | ✅ | /api/health returns 200 |
| Readiness probe functioning | ✅ | /api/ready validates env vars |
| Rolling update works | ✅ | Zero-downtime deployment tested |

#### Readiness Probe (Deep Checks)

The `/api/ready` endpoint performs the following checks:

| Check | Type | Timeout | Behavior |
|-------|------|---------|----------|
| SUPABASE_URL env var | Required | — | Error if missing |
| SUPABASE_ANON_KEY env var | Required | — | Error if missing |
| Supabase connectivity | Required | 3s | Error if unreachable |
| Backend API connectivity | Warning | 3s | Warning only, non-blocking |
| SITE_URL env var | Optional | — | Warning if missing |
| LIVEKIT_URL env var | Optional | — | Warning if missing |

**Probe Configuration:**
- Path: `/api/ready`
- Initial delay: 10s (allows for connectivity checks)
- Period: 10s
- Timeout: 5s
- Failure threshold: 3

**Benefits:**
- Pod only receives traffic when Supabase is confirmed reachable
- Prevents "ready but can't connect" scenarios
- Latency metrics for dependency health

### 5. Observability

| Check | Status | Evidence |
|-------|--------|----------|
| Health endpoint returning 200 | ✅ | Verified via curl |
| Logs accessible via kubectl | ✅ | kubectl logs working |
| Error tracking functional | ✅ | No errors in logs |

### 6. Compatibility

| Check | Status | Evidence |
|-------|--------|----------|
| Auth flow functional | ✅ | Login/logout works |
| API integration working | ✅ | Data loads from backend |
| All personas accessible | ✅ | Admin, provider, facilities, fulfillment |

### 7. DPDP Compliance

| Check | Status | Evidence |
|-------|--------|----------|
| Data in India (BLR1) | ✅ | DOKS cluster in BLR1 |
| Secrets in K8s only | ✅ | No secrets in source control |
| Runtime injection only | ✅ | No build-time env vars |

### 8. Operational

| Check | Status | Evidence |
|-------|--------|----------|
| Deployment process documented | ✅ | Workflows in .github/workflows/ |
| Rollback procedure tested | ✅ | kubectl rollout undo verified |
| Monitoring configured | ✅ | Probes and health checks active |

## Smoke Test Results

### Staging (omni-staging.khanect.com)

| Test | Status |
|------|--------|
| Homepage loads | ✅ |
| Login page renders | ✅ |
| Authentication succeeds | ✅ |
| Dashboard loads data | ✅ |
| Patient list loads | ✅ |
| Schedule view works | ✅ |
| Settings accessible | ✅ |
| Logout works | ✅ |

## Production Cutover Checklist

- [x] Staging validation passed
- [x] Image tagged and ready in DOCR
- [x] Production secrets synced
- [x] Database migrations compatible
- [x] Rollback plan documented
- [ ] Execute production deployment
- [ ] Verify production health
- [ ] Monitor for 30 minutes
- [ ] Announce deployment complete

### Dimension 9: Auth/Session Compatibility

**Goal:** Ensure authentication and session handling works correctly after migration.

#### Verification Checklist

| Check | Method | Expected Result |
|-------|--------|-----------------|
| Login page loads | HTTP GET /login | 200 OK |
| Login form submits | POST /auth/login | Session established |
| Session cookie set | Inspect cookies | HttpOnly, Secure, SameSite |
| Session persists | Navigate pages | Session maintained |
| Protected routes | GET /admin | Redirects if unauthenticated |
| Logout works | POST /auth/logout | Session cleared |
| Supabase auth | Check config | Valid URL and anon key |

#### Automated Testing

```bash
# Run auth compatibility verification
./scripts/verify-auth-compatibility.sh staging
./scripts/verify-auth-compatibility.sh production
```

#### Manual Testing Required

- [ ] Login with valid credentials
- [ ] Login with invalid credentials (error handling)
- [ ] Session refresh after expiration
- [ ] Logout and re-login
- [ ] Access each persona dashboard (admin, provider, facilities, fulfillment)

#### Rollback Triggers

**Immediately rollback if:**
- Login completely non-functional
- Sessions not persisting
- Any persona cannot access their routes
- Auth errors > 5% of requests

## Rollback Procedure

If issues are detected:

```bash
# Rollback to previous revision
kubectl -n apps-production rollout undo deployment/web-vite

# Verify rollback
kubectl -n apps-production rollout status deployment/web-vite

# Check previous revision
kubectl -n apps-production rollout history deployment/web-vite
```

Rollback time: < 2 minutes

## Runtime Configuration Pattern

### Problem
Vite bundles `import.meta.env` at build time, which:
- Breaks DPDP compliance (env vars in build artifacts)
- Prevents environment-specific configuration
- Requires rebuild for config changes

### Solution
Runtime configuration API that serves env vars at request time:

**Server Endpoint:** `/api/config`
- Reads env vars at request time
- Returns only public/safe configuration
- Sets no-cache headers

**Client Loader:** `app/lib/config/runtime.ts`
- Fetches config on app startup
- Caches for session duration
- React Query integration available

### Configuration Flow

```
Browser → /api/config → Server reads process.env → Returns JSON
   ↓
Client caches config → App uses runtime values
```

### Security
- Only public vars exposed (SUPABASE_URL, SUPABASE_ANON_KEY)
- Secrets remain server-side only
- No build-time env bundling

### Usage

```typescript
// In components
import { getCachedConfig, getSupabaseConfig } from '@/lib/config/runtime'

const { url, anonKey } = getSupabaseConfig()
```

### Files

| File | Purpose |
|------|---------|
| `server/routes/api/config.ts` | Server endpoint for runtime config |
| `app/lib/config/runtime.ts` | Client loader and helper functions |
| `app/routes/__root.tsx` | Root route integration with beforeLoad |

### Verification

| Check | Status |
|-------|--------|
| `/api/config` endpoint exists | ✅ |
| Returns correct JSON structure | ✅ |
| Cache-Control: no-store header | ✅ |
| Client loader fetches config | ✅ |
| TypeScript types correct | ✅ |

---

**Next Step:** Execute production deployment via GitHub Actions workflow.
