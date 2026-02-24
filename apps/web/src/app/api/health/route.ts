import { NextResponse } from 'next/server'
import { withApiTelemetry } from '@/lib/observability/api-telemetry'

export async function GET() {
  return withApiTelemetry(
    {
      route: '/api/health',
      method: 'GET',
      captureSentry: true,
    },
    async () =>
      NextResponse.json({
        status: 'ok',
        service: 'web',
        timestamp: new Date().toISOString(),
        uptimeSeconds: Math.floor(process.uptime()),
      })
  )
}

