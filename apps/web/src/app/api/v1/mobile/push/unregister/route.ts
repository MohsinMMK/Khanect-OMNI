import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { unregisterPushToken } from '@/lib/notifications/push'
import { withApiTelemetry } from '@/lib/observability/api-telemetry'

export async function POST(request: NextRequest) {
  return withApiTelemetry(
    {
      route: '/api/v1/mobile/push/unregister',
      method: 'POST',
      captureSentry: true,
    },
    async () => {
      try {
        const supabase = await createClient()

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser()
        if (authError || !user) {
          return NextResponse.json(
            { error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } },
            { status: 401 }
          )
        }

        const body = await request.json()

        // Manual validation
        if (!body.token || typeof body.token !== 'string' || body.token.length === 0) {
          return NextResponse.json(
            { error: { code: 'VALIDATION_ERROR', message: 'Token is required' } },
            { status: 400 }
          )
        }

        await unregisterPushToken(user.id, body.token)

        return NextResponse.json({ success: true })
      } catch (error) {
        console.error('Push unregister error:', error)
        return NextResponse.json(
          { error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
          { status: 500 }
        )
      }
    }
  )
}
