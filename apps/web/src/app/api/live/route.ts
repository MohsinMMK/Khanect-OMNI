import { NextResponse } from 'next/server'
import { withApiTelemetry } from '@/lib/observability/api-telemetry'

export async function GET() {
  return withApiTelemetry(
    {
      route: '/api/live',
      method: 'GET',
      captureSentry: true,
    },
    async () =>
      NextResponse.json({
        status: 'alive',
        service: 'web',
        timestamp: new Date().toISOString(),
      })
  )
}

