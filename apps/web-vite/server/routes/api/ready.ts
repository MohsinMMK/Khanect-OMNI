/**
 * Readiness check endpoint for Kubernetes readiness probes.
 * Validates required environment variables and dependencies.
 */
export default defineEventHandler(() => {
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

  // Return 503 Service Unavailable if critical checks fail
  if (overallStatus === 'error') {
    throw createError({
      statusCode: 503,
      statusMessage: 'Service Unavailable',
      data: response,
    })
  }

  return response
})
