---
wave: 5
depends_on: ['34-PLAN-04-health-endpoint', '34-PLAN-02-k8s-base']
estimated_effort: 2h
files_modified:
  - apps/web-vite/server/routes/api/ready.ts
  - infra/k8s/web-vite/base/deployment.yaml
autonomous: true
gap_closure: true
---

# Plan 34-08: Deep Readiness Checks (Gap Closure)

## Objective

Enhance `/api/ready` endpoint to perform actual connectivity checks (not just env var presence). Eliminate "shallow readiness" risk where pods report ready but can't connect to dependencies.

## Background

Cross-AI review identified **HIGH risk**: Current readiness only checks env vars exist. This gap closure adds Supabase and backend connectivity probes.

## Tasks

<task>
<id>1</id>
<description>Update readiness endpoint with Supabase connectivity check</description>
<read_first>
- apps/web-vite/server/routes/api/ready.ts (existing readiness endpoint)
- apps/web-vite/app/lib/supabase/ (supabase client if exists)
- .planning/phases/34-production-deploy/34-REVIEWS.md (P0 concern: shallow readiness)
</read_first>
<action>
Update `apps/web-vite/server/routes/api/ready.ts` to add Supabase connectivity check:

Replace the existing file content with:

```typescript
import { defineEventHandler } from 'h3'

interface HealthCheck {
  status: 'ok' | 'error' | 'warning'
  error?: string
  latencyMs?: number
}

interface ReadinessResponse {
  status: 'ok' | 'error'
  service: string
  timestamp: string
  checks: Record<string, HealthCheck>
}

export default defineEventHandler(async (event): Promise<ReadinessResponse> => {
  const checks: Record<string, HealthCheck> = {}
  let overallStatus: 'ok' | 'error' = 'ok'

  // Check 1: Required environment variables present
  const requiredEnvVars = ['SUPABASE_URL', 'SUPABASE_ANON_KEY']
  for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
      checks[envVar] = { status: 'error', error: 'Missing environment variable' }
      overallStatus = 'error'
    } else {
      checks[envVar] = { status: 'ok' }
    }
  }

  // Check 2: Supabase connectivity (lightweight health check)
  if (process.env.SUPABASE_URL) {
    const startTime = Date.now()
    try {
      // Lightweight health check to Supabase REST API
      const healthUrl = `${process.env.SUPABASE_URL}/rest/v1/`
      const response = await fetch(healthUrl, {
        method: 'HEAD',
        headers: {
          'apikey': process.env.SUPABASE_ANON_KEY || '',
        },
        // Short timeout to fail fast
        signal: AbortSignal.timeout(3000),
      })

      const latencyMs = Date.now() - startTime

      if (response.status === 401) {
        // 401 is expected for HEAD request without auth
        // It means Supabase is reachable and responding
        checks['supabase_connectivity'] = {
          status: 'ok',
          latencyMs,
        }
      } else if (response.ok || response.status === 405) {
        // 405 Method Not Allowed is also acceptable (HEAD not supported)
        checks['supabase_connectivity'] = {
          status: 'ok',
          latencyMs,
        }
      } else {
        checks['supabase_connectivity'] = {
          status: 'error',
          error: `Unexpected status: ${response.status}`,
          latencyMs,
        }
        overallStatus = 'error'
      }
    } catch (error) {
      checks['supabase_connectivity'] = {
        status: 'error',
        error: error instanceof Error ? error.message : 'Connection failed',
      }
      overallStatus = 'error'
    }
  }

  // Check 3: Backend API connectivity (if configured)
  if (process.env.API_URL) {
    const startTime = Date.now()
    try {
      const response = await fetch(`${process.env.API_URL}/health`, {
        method: 'GET',
        signal: AbortSignal.timeout(3000),
      })

      const latencyMs = Date.now() - startTime

      if (response.ok) {
        checks['backend_connectivity'] = {
          status: 'ok',
          latencyMs,
        }
      } else {
        checks['backend_connectivity'] = {
          status: 'warning', // Warning, not error - app can function without backend temporarily
          error: `Status: ${response.status}`,
          latencyMs,
        }
      }
    } catch (error) {
      checks['backend_connectivity'] = {
        status: 'warning',
        error: error instanceof Error ? error.message : 'Connection failed',
      }
      // Don't fail readiness for backend - it's a warning only
    }
  } else {
    checks['backend_connectivity'] = {
      status: 'warning',
      error: 'API_URL not configured',
    }
  }

  // Check 4: Optional environment variables
  const optionalEnvVars = ['SITE_URL', 'LIVEKIT_URL']
  for (const envVar of optionalEnvVars) {
    checks[envVar] = {
      status: process.env[envVar] ? 'ok' : 'warning',
      error: process.env[envVar] ? undefined : 'Optional variable not set',
    }
  }

  const response: ReadinessResponse = {
    status: overallStatus,
    service: 'web-vite',
    timestamp: new Date().toISOString(),
    checks,
  }

  event.node.res.statusCode = overallStatus === 'ok' ? 200 : 503
  return response
})
```

This enhanced readiness check now:
1. Verifies env vars are present
2. Actually connects to Supabase (3 second timeout)
3. Attempts to connect to backend API (warning only, not blocking)
4. Reports latency for each check
5. Returns 503 if Supabase is unreachable
</action>
<acceptance_criteria>
- `apps/web-vite/server/routes/api/ready.ts` exists and is updated
- File contains `supabase_connectivity` check with fetch to Supabase REST API
- File contains `backend_connectivity` check (warning only, not error)
- File uses `AbortSignal.timeout(3000)` for timeouts
- Returns status 503 when Supabase connectivity fails
- Returns latencyMs for connectivity checks
- TypeScript types are defined for HealthCheck and ReadinessResponse
</acceptance_criteria>
</task>

<task>
<id>2</id>
<description>Build and verify enhanced readiness endpoint</description>
<read_first>
- apps/web-vite/server/routes/api/ready.ts (updated file)
- apps/web-vite/package.json (build scripts)
</read_first>
<action>
Build the application and verify the enhanced readiness endpoint:

```bash
cd apps/web-vite
pnpm build
```

Verify the build completes without TypeScript errors.

Test the endpoint locally (without env vars - should fail):
```bash
pnpm preview &
sleep 3
curl -s http://localhost:3000/api/ready | head -c 500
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
    "supabase_connectivity": { "status": "error", "error": "..." },
    "backend_connectivity": { "status": "warning", "error": "API_URL not configured" },
    "SITE_URL": { "status": "warning", "error": "Optional variable not set" },
    "LIVEKIT_URL": { "status": "warning", "error": "Optional variable not set" }
  }
}
```

Stop the preview server after verification.
</action>
<acceptance_criteria>
- `pnpm build` completes without TypeScript errors
- Build output shows no errors in ready.ts
- Endpoint returns JSON with all check categories
- Endpoint returns 503 when Supabase env vars missing
- Checks include supabase_connectivity and backend_connectivity
</acceptance_criteria>
</task>

<task>
<id>3</id>
<description>Update deployment with readiness probe settings</description>
<read_first>
- infra/k8s/web-vite/base/deployment.yaml (current deployment)
- apps/web-vite/server/routes/api/ready.ts (enhanced readiness endpoint)
</read_first>
<action>
Verify and update `infra/k8s/web-vite/base/deployment.yaml` readiness probe:

Ensure the deployment has the following readiness probe configuration:

```yaml
readinessProbe:
  httpGet:
    path: /api/ready
    port: 3000
  initialDelaySeconds: 10  # Increased to allow for connectivity checks
  periodSeconds: 10
  timeoutSeconds: 5        # Must be > endpoint's 3s timeout + buffer
  failureThreshold: 3
```

Update the initialDelaySeconds from 5 to 10 to account for the time needed to perform connectivity checks.

Also add a comment explaining the readiness check:

```yaml
# Readiness probe checks:
# 1. Required env vars present (SUPABASE_URL, SUPABASE_ANON_KEY)
# 2. Supabase connectivity (3s timeout)
# 3. Backend API connectivity (warning only)
# Returns 503 if critical checks fail - pod receives no traffic
readinessProbe:
```

Verify the deployment YAML is valid:
```bash
kubectl apply --dry-run=client -f infra/k8s/web-vite/base/deployment.yaml
```
</action>
<acceptance_criteria>
- `infra/k8s/web-vite/base/deployment.yaml` has readinessProbe.path: /api/ready
- initialDelaySeconds is 10 (increased from 5)
- timeoutSeconds is 5
- Deployment has comment explaining readiness checks
- `kubectl apply --dry-run=client` passes
</acceptance_criteria>
</task>

<task>
<id>4</id>
<description>Document the deep readiness check behavior</description>
<read_first>
- .planning/phases/34-production-deploy/34-VALIDATION.md (validation doc)
- apps/web-vite/server/routes/api/ready.ts
</read_first>
<action>
Update `.planning/phases/34-production-deploy/34-VALIDATION.md` to document the deep readiness checks:

Find the "Dimension 4: Reliability" section and update it to include:

```markdown
### Readiness Probe (Deep Checks)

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
```
</action>
<acceptance_criteria>
- 34-VALIDATION.md contains "Dimension 4: Reliability" section
- Section includes table of readiness checks
- Section includes probe configuration
- Section explains the benefits of deep checks
</acceptance_criteria>
</task>

## Verification Criteria

1. **Deep Checks**: Supabase connectivity verified with actual HTTP call
2. **Timeouts**: 3s timeout for external calls, 5s for probe
3. **Latency**: Response includes latencyMs for each check
4. **Fail Fast**: Returns 503 immediately when Supabase unreachable
5. **Documentation**: Validation doc updated with check details

## Must-Haves for Goal-Backward Verification

- [ ] `/api/ready` performs actual Supabase connectivity check
- [ ] Connectivity check has 3 second timeout
- [ ] Response includes latencyMs for connectivity checks
- [ ] Returns 503 when Supabase is unreachable
- [ ] Deployment probe timeout > endpoint timeout
- [ ] Validation doc documents the deep checks
</plan>
