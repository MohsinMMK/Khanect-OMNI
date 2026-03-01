import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { registerPushToken } from '@/lib/notifications/push'
import { withApiTelemetry } from '@/lib/observability/api-telemetry'

const VALID_PLATFORMS = ['ios', 'android', 'web'] as const
type Platform = (typeof VALID_PLATFORMS)[number]

function isValidPlatform(platform: string): platform is Platform {
  return VALID_PLATFORMS.includes(platform as Platform)
}

export async function POST(request: NextRequest) {
  return withApiTelemetry(
    {
      route: '/api/v1/mobile/push/register',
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

        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('tenant_id')
          .eq('id', user.id)
          .single()

        if (userError || !userData?.tenant_id) {
          return NextResponse.json(
            { error: { code: 'TENANT_NOT_FOUND', message: 'Tenant not found' } },
            { status: 403 }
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

        if (!body.platform || !isValidPlatform(body.platform)) {
          return NextResponse.json(
            { error: { code: 'VALIDATION_ERROR', message: 'Valid platform (ios, android, web) is required' } },
            { status: 400 }
          )
        }

        if (body.device_info !== undefined && (typeof body.device_info !== 'object' || body.device_info === null)) {
          return NextResponse.json(
            { error: { code: 'VALIDATION_ERROR', message: 'Device info must be an object with string values' } },
            { status: 400 }
          )
        }

        const deviceInfo = body.device_info as Record<string, string> | undefined

        await registerPushToken(
          user.id,
          userData.tenant_id,
          body.token,
          body.platform,
          deviceInfo
        )

        return NextResponse.json({ success: true })
      } catch (error) {
        console.error('Push register error:', error)
        return NextResponse.json(
          { error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
          { status: 500 }
        )
      }
    }
  )
}
