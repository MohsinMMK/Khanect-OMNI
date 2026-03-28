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
