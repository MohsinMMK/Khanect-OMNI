# Plan 34-04 Summary: Health Check Endpoints

**Status:** ✅ COMPLETE  
**Date:** 2026-03-29  
**Commits:** 3 commits  

## Tasks Completed

### ✅ Task 1: Create basic health endpoint
Created `apps/web-vite/server/routes/api/health.ts` with Nitro server route:
- Returns status: 'ok', service: 'web-vite', timestamp, and uptime
- Used for Kubernetes liveness probes
- Simple, always returns 200 when server is running

### ✅ Task 2: Create readiness endpoint with dependency checks
Created `apps/web-vite/server/routes/api/ready.ts` with Nitro server route:
- Checks required environment variables: SUPABASE_URL, SUPABASE_ANON_KEY
- Checks optional environment variables: API_URL, SITE_URL
- Returns 200 when all required checks pass
- Returns 503 when critical dependencies are missing
- Provides detailed checks object for debugging

### ✅ Task 3: Build and verify health endpoints locally
- `pnpm build` completes successfully
- TypeScript type-checking passes
- Nitro server routes are included in build output
- Updated `vite.config.ts` to configure server scanDirs

### ⏸️ Task 4: Update deployment to use separate readiness probe
**Skipped** - This task depends on Plan 02 (K8s base manifests) which is not yet implemented.

## Files Created/Modified

| File | Change |
|------|--------|
| `apps/web-vite/server/routes/api/health.ts` | Created - Nitro health endpoint |
| `apps/web-vite/server/routes/api/ready.ts` | Created - Nitro readiness endpoint |
| `apps/web-vite/vite.config.ts` | Modified - Added server scanDirs config |
| `packages/data-layer/src/runtime/types.ts` | Fixed - Removed unused Task import |

## Implementation Details

### Nitro Server Routes
Used Nitro's server route pattern (standard for TanStack Start) instead of the file-based API routes that don't exist in the current version:

```typescript
// server/routes/api/health.ts
export default defineEventHandler(() => {
  return {
    status: 'ok',
    service: 'web-vite',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  }
})
```

### Configuration
Added to `vite.config.ts`:
```typescript
server: {
  scanDirs: ['./server'],
}
```

## Health Endpoint Response Format

### GET /api/health
```json
{
  "status": "ok",
  "service": "web-vite",
  "timestamp": "2026-03-29T04:00:00.000Z",
  "uptime": 123.456
}
```

### GET /api/ready
Success (200):
```json
{
  "status": "ok",
  "service": "web-vite",
  "timestamp": "2026-03-29T04:00:00.000Z",
  "checks": {
    "SUPABASE_URL": { "status": "ok" },
    "SUPABASE_ANON_KEY": { "status": "ok" },
    "API_URL": { "status": "ok" },
    "SITE_URL": { "status": "warning", "error": "Optional variable not set" }
  }
}
```

Failure (503):
```json
{
  "status": "error",
  "service": "web-vite",
  "timestamp": "2026-03-29T04:00:00.000Z",
  "checks": {
    "SUPABASE_URL": { "status": "error", "error": "Missing environment variable" },
    "SUPABASE_ANON_KEY": { "status": "error", "error": "Missing environment variable" }
  }
}
```

## Kubernetes Probe Configuration (Pending Task 4)

When K8s manifests are ready (Plan 02), configure:

```yaml
livenessProbe:
  httpGet:
    path: /api/health
    port: 3000
  initialDelaySeconds: 15
  periodSeconds: 30

readinessProbe:
  httpGet:
    path: /api/ready
    port: 3000
  initialDelaySeconds: 5
  periodSeconds: 10
```

## Notes

- The original plan specified `createAPIFileRoute` from `@tanstack/react-start/api`, but this doesn't exist in version 1.167.8
- Used Nitro server routes instead, which is the standard pattern for TanStack Start
- Build verification successful - all routes compile and bundle correctly
