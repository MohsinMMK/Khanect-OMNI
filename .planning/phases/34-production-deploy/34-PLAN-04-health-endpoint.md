---
wave: 2
depends_on: ['34-PLAN-02-k8s-base']
estimated_effort: 1h
files_modified:
  - apps/web-vite/app/routes/api/health.ts
  - apps/web-vite/app/routes/api/ready.ts
autonomous: true
---

# Plan 34-04: Health Check Endpoints

## Objective

Implement health check API endpoints for Kubernetes liveness and readiness probes, following TanStack Start patterns and providing appropriate health status for SSR deployment.

## Tasks

<task>
<id>1</id>
<description>Create basic health endpoint</description>
<read_first>
- apps/web-vite/app/routes/ (existing route structure)
- .planning/phases/34-production-deploy/34-RESEARCH.md (Nitro health endpoint pattern)
- infra/k8s/web-vite/base/deployment.yaml (probe configuration shows /api/health path)
</read_first>
<action>
Create `apps/web-vite/app/routes/api/health.ts` with the following content:

```typescript
import { createAPIFileRoute } from '@tanstack/react-start/api'

export const APIRoute = createAPIFileRoute('/api/health')({
  GET: async () => {
    const health = {
      status: 'ok',
      service: 'web-vite',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    }

    return Response.json(health, { status: 200 })
  },
})
```

This endpoint provides basic liveness information and will be used by both liveness and readiness probes initially.
</action>
<acceptance_criteria>
- `apps/web-vite/app/routes/api/health.ts` exists
- File imports `createAPIFileRoute` from '@tanstack/react-start/api'
- File exports `APIRoute` with GET handler
- GET handler returns JSON with status: 'ok', service: 'web-vite', timestamp, and uptime
- Response status is 200
</acceptance_criteria>
</task>

<task>
<id>2</id>
<description>Create readiness endpoint with dependency checks</description>
<read_first>
- apps/web-vite/app/routes/api/health.ts (basic health endpoint)
- .planning/phases/34-production-deploy/34-CONTEXT.md (D-04 to D-07: runtime env injection)
- apps/web-vite/app/lib/ (any existing server-side utilities)
</read_first>
<action>
Create `apps/web-vite/app/routes/api/ready.ts` with the following content:

```typescript
import { createAPIFileRoute } from '@tanstack/react-start/api'

export const APIRoute = createAPIFileRoute('/api/ready')({
  GET: async () => {
    const checks: Record<string, { status: string; error?: string }> = {}
    let overallStatus = 'ok'

    // Check required environment variables
    const requiredEnvVars = [
      'SUPABASE_URL',
      'SUPABASE_ANON_KEY',
    ]

    for (const envVar of requiredEnvVars) {
      if (!process.env[envVar]) {
        checks[envVar] = { status: 'error', error: 'Missing environment variable' }
        overallStatus = 'error'
      } else {
        checks[envVar] = { status: 'ok' }
      }
    }

    // Check optional but important env vars
    const optionalEnvVars = ['API_URL', 'SITE_URL']
    for (const envVar of optionalEnvVars) {
      checks[envVar] = { 
        status: process.env[envVar] ? 'ok' : 'warning',
        error: process.env[envVar] ? undefined : 'Optional variable not set'
      }
    }

    const response = {
      status: overallStatus,
      service: 'web-vite',
      timestamp: new Date().toISOString(),
      checks,
    }

    return Response.json(response, { 
      status: overallStatus === 'ok' ? 200 : 503 
    })
  },
})
```

This endpoint provides detailed readiness checks including environment variable validation. Returns 503 if critical dependencies are missing.
</action>
<acceptance_criteria>
- `apps/web-vite/app/routes/api/ready.ts` exists
- File imports `createAPIFileRoute` from '@tanstack/react-start/api'
- File exports `APIRoute` with GET handler
- GET handler checks for required env vars: SUPABASE_URL, SUPABASE_ANON_KEY
- GET handler checks for optional env vars: API_URL, SITE_URL
- Response includes status, service, timestamp, and checks object
- Returns status 200 when all checks pass
- Returns status 503 when required checks fail
</acceptance_criteria>
</task>

<task>
<id>3</id>
<description>Build and verify health endpoints locally</description>
<read_first>
- apps/web-vite/app/routes/api/health.ts
- apps/web-vite/app/routes/api/ready.ts
- apps/web-vite/package.json (build scripts)
</read_first>
<action>
Build the application and verify the health endpoints work:

```bash
cd apps/web-vite
pnpm build
```

Start the production server:

```bash
pnpm preview
```

In another terminal, test the health endpoint:

```bash
curl http://localhost:3000/api/health
```

Expected response:
```json
{
  "status": "ok",
  "service": "web-vite",
  "timestamp": "2026-03-29T...",
  "uptime": 1.234
}
```

Test the readiness endpoint:

```bash
curl http://localhost:3000/api/ready
```

Expected response (without env vars):
```json
{
  "status": "error",
  "service": "web-vite",
  "timestamp": "2026-03-29T...",
  "checks": {
    "SUPABASE_URL": { "status": "error", "error": "Missing environment variable" },
    "SUPABASE_ANON_KEY": { "status": "error", "error": "Missing environment variable" },
    "API_URL": { "status": "warning", "error": "Optional variable not set" },
    "SITE_URL": { "status": "warning", "error": "Optional variable not set" }
  }
}
```

Test with env vars:

```bash
SUPABASE_URL=https://test.supabase.co SUPABASE_ANON_KEY=test pnpm preview
```

Then verify /api/ready returns status: ok.

Stop the preview server after verification.
</action>
<acceptance_criteria>
- `pnpm build` completes successfully
- `curl http://localhost:3000/api/health` returns JSON with status: 'ok'
- `curl http://localhost:3000/api/ready` returns JSON response
- Without env vars, /api/ready returns status: 'error' and HTTP 503
- With SUPABASE_URL and SUPABASE_ANON_KEY set, /api/ready returns status: 'ok' and HTTP 200
</acceptance_criteria>
</task>

<task>
<id>4</id>
<description>Update deployment to use separate readiness probe</description>
<read_first>
- infra/k8s/web-vite/base/deployment.yaml (current probe config)
- apps/web-vite/app/routes/api/ready.ts (readiness endpoint)
</read_first>
<action>
Update `infra/k8s/web-vite/base/deployment.yaml` to use separate endpoints for liveness and readiness probes:

Change the readinessProbe to use `/api/ready`:

```yaml
readinessProbe:
  httpGet:
    path: /api/ready
    port: 3000
  initialDelaySeconds: 5
  periodSeconds: 10
  timeoutSeconds: 5
  failureThreshold: 3
```

Keep livenessProbe using `/api/health`:

```yaml
livenessProbe:
  httpGet:
    path: /api/health
    port: 3000
  initialDelaySeconds: 15
  periodSeconds: 30
  timeoutSeconds: 5
  failureThreshold: 3
```

This separation allows:
- Liveness probe: Simple check that server is running (always returns 200)
- Readiness probe: Comprehensive check including env vars (returns 503 if not ready)

Verify the updated deployment:

```bash
kubectl kustomize infra/k8s/web-vite/base | grep -A5 "readinessProbe:"
kubectl kustomize infra/k8s/web-vite/base | grep -A5 "livenessProbe:"
```
</action>
<acceptance_criteria>
- Deployment readinessProbe path is `/api/ready`
- Deployment livenessProbe path is `/api/health`
- Both probes use port 3000
- kubectl kustomize shows correct paths for each probe
</acceptance_criteria>
</task>

## Verification Criteria

1. **Health Endpoint**: Returns 200 with basic status info
2. **Ready Endpoint**: Returns 200/503 based on env var checks
3. **Build Integration**: Endpoints work in production build
4. **Probe Configuration**: Liveness uses /api/health, readiness uses /api/ready
5. **Error Handling**: Proper HTTP status codes for different states

## Must-Haves for Goal-Backward Verification

- [ ] /api/health endpoint exists and returns status 200
- [ ] /api/ready endpoint exists and validates environment variables
- [ ] /api/ready returns 503 when required env vars are missing
- [ ] /api/ready returns 200 when all required env vars are present
- [ ] Liveness probe configured to use /api/health
- [ ] Readiness probe configured to use /api/ready
- [ ] Both endpoints work in production build (pnpm build && pnpm preview)
