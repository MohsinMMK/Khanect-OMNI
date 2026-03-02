import { NextRequest, NextResponse } from 'next/server'
import { runAppointmentRemindersJob } from '@/jobs/appointment-reminders'

interface BookingConfirmationPayload {
  tenantId: string
  initiatedBy?: string | null
  reason?: string
  channels?: Array<'email' | 'whatsapp'>
  windowStart?: string
  windowEnd?: string
  dryRun?: boolean
  limit?: number
}

function unauthorized(message: string) {
  return NextResponse.json({ error: 'Unauthorized', message }, { status: 401 })
}

function badRequest(message: string) {
  return NextResponse.json({ error: 'BadRequest', message }, { status: 400 })
}

export async function POST(request: NextRequest) {
  const expectedSecret = process.env.WEB_INTERNAL_SHARED_SECRET
  const providedSecret = request.headers.get('x-internal-shared-secret')

  if (!expectedSecret) {
    return unauthorized('WEB_INTERNAL_SHARED_SECRET is not configured')
  }

  if (!providedSecret || providedSecret !== expectedSecret) {
    return unauthorized('Invalid internal shared secret')
  }

  let payload: BookingConfirmationPayload
  try {
    payload = (await request.json()) as BookingConfirmationPayload
  } catch {
    return badRequest('Invalid JSON payload')
  }

  if (!payload?.tenantId) {
    return badRequest('tenantId is required')
  }

  const summary = await runAppointmentRemindersJob({
    tenantId: payload.tenantId,
    initiatedBy: payload.initiatedBy ?? 'ai-retell',
    reason: payload.reason ?? 'ai-booking-confirmation',
    channels: payload.channels?.length ? payload.channels : ['whatsapp'],
    windowStart: payload.windowStart,
    windowEnd: payload.windowEnd,
    dryRun: payload.dryRun ?? false,
    limit: payload.limit ?? 100,
  })

  return NextResponse.json(
    {
      status: 'ok',
      job: 'appointment-reminders',
      summary,
    },
    { status: 200 }
  )
}
