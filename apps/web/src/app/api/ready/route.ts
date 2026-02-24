import { NextResponse } from 'next/server'
import { withApiTelemetry } from '@/lib/observability/api-telemetry'
import { createClient } from '@/lib/supabase/server'

const REQUIRED_ENV = ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY']

export async function GET() {
  return withApiTelemetry(
    {
      route: '/api/ready',
      method: 'GET',
      captureSentry: true,
    },
    async () => {
      const missingEnv = REQUIRED_ENV.filter(name => !process.env[name])
      if (missingEnv.length > 0) {
        return NextResponse.json(
          {
            status: 'not_ready',
            checks: {
              env: 'missing',
              missing: missingEnv,
            },
            timestamp: new Date().toISOString(),
          },
          { status: 503 }
        )
      }

      try {
        const supabase = await createClient()
        // Lightweight check that the client can reach the API.
        await supabase.auth.getSession()
      } catch (error) {
        return NextResponse.json(
          {
            status: 'not_ready',
            checks: {
              supabase: 'unreachable',
              error: error instanceof Error ? error.message : 'Unknown error',
            },
            timestamp: new Date().toISOString(),
          },
          { status: 503 }
        )
      }

      return NextResponse.json({
        status: 'ready',
        checks: {
          env: 'ok',
          supabase: 'ok',
        },
        timestamp: new Date().toISOString(),
      })
    }
  )
}

