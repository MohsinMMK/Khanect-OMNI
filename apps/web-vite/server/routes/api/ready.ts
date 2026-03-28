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
