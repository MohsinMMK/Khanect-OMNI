import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { env } from '@/lib/config/env'
import { sanitizeJobData, triggerJob } from '@/lib/jobs/trigger'

type ReminderChannel = 'email' | 'whatsapp'

interface AppointmentPatient {
  id: string
  full_name?: string | null
  email?: string | null
  phone?: string | null
}

interface AppointmentReminderRow {
  id: string
  tenant_id: string
  patient_id?: string | null
  scheduled_at: string
  status?: string | null
  reminder_sent_at?: string | null
  patient_email?: string | null
  patient_phone?: string | null
  patient_name?: string | null
  patients?: AppointmentPatient | AppointmentPatient[] | null
}

export interface AppointmentReminderPayload {
  tenantId: string
  initiatedBy?: string | null
  reason?: string
  channels?: ReminderChannel[]
  windowStart?: string
  windowEnd?: string
  dryRun?: boolean
  limit?: number
}

export interface AppointmentReminderJobSummary {
  processed: number
  remindersSent: number
  skipped: number
  failed: number
  failures: Array<{ appointmentId: string; message: string }>
}

function createServiceRoleClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!serviceRoleKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is required for appointment reminder jobs')
  }

  return createSupabaseClient(env.supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}

function clampLimit(limit?: number) {
  if (!limit || Number.isNaN(limit)) {
    return 200
  }

  return Math.max(1, Math.min(limit, 1000))
}

function resolveWindow(payload: AppointmentReminderPayload) {
  const start = payload.windowStart ? new Date(payload.windowStart) : new Date()
  const end = payload.windowEnd ? new Date(payload.windowEnd) : new Date(start.getTime() + (24 * 60 * 60 * 1000))

  if (Number.isNaN(start.valueOf()) || Number.isNaN(end.valueOf())) {
    throw new Error('Invalid reminder window date values')
  }

  if (end <= start) {
    throw new Error('Reminder window end must be greater than start')
  }

  return {
    startIso: start.toISOString(),
    endIso: end.toISOString(),
  }
}

async function fetchAppointmentsForReminder(payload: AppointmentReminderPayload) {
  const supabase = createServiceRoleClient()
  const { startIso, endIso } = resolveWindow(payload)
  const limit = clampLimit(payload.limit)

  const primaryQuery = await supabase
    .from('appointments')
    .select(`
      id,
      tenant_id,
      patient_id,
      scheduled_at,
      status,
      reminder_sent_at,
      patient_email,
      patient_phone,
      patient_name,
      patients:patient_id (
        id,
        full_name,
        email,
        phone
      )
    `)
    .eq('tenant_id', payload.tenantId)
    .gte('scheduled_at', startIso)
    .lte('scheduled_at', endIso)
    .is('reminder_sent_at', null)
    .limit(limit)

  if (!primaryQuery.error) {
    return (primaryQuery.data ?? []) as unknown as AppointmentReminderRow[]
  }

  // Fallback when relation alias or patient columns are not available yet.
  const fallbackQuery = await supabase
    .from('appointments')
    .select('id, tenant_id, patient_id, scheduled_at, status, reminder_sent_at')
    .eq('tenant_id', payload.tenantId)
    .gte('scheduled_at', startIso)
    .lte('scheduled_at', endIso)
    .is('reminder_sent_at', null)
    .limit(limit)

  if (fallbackQuery.error) {
    throw new Error(`Failed to fetch appointments for reminders: ${fallbackQuery.error.message}`)
  }

  return (fallbackQuery.data ?? []) as AppointmentReminderRow[]
}

function extractPatient(appointment: AppointmentReminderRow) {
  if (!appointment.patients) {
    return null
  }

  if (Array.isArray(appointment.patients)) {
    return appointment.patients[0] ?? null
  }

  return appointment.patients
}

function buildReminderMessage(appointment: AppointmentReminderRow) {
  const patient = extractPatient(appointment)
  const patientName =
    patient?.full_name ??
    appointment.patient_name ??
    'Patient'

  const scheduleLabel = new Date(appointment.scheduled_at).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })

  return `Hello ${patientName}, this is a reminder for your appointment scheduled on ${scheduleLabel}.`
}

function buildReminderRecipients(appointment: AppointmentReminderRow) {
  const patient = extractPatient(appointment)

  return {
    email: patient?.email ?? appointment.patient_email ?? null,
    whatsapp: patient?.phone ?? appointment.patient_phone ?? null,
  }
}

async function sendEmailReminder(email: string, message: string) {
  const resendApiKey = process.env.RESEND_API_KEY

  if (!resendApiKey) {
    throw new Error('RESEND_API_KEY is required for email reminders')
  }

  const from = process.env.RESEND_FROM_EMAIL ?? 'notifications@khanect.health'
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${resendApiKey}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject: 'Appointment Reminder',
      text: message,
    }),
  })

  if (!response.ok) {
    const responseText = await response.text()
    throw new Error(`Resend failed: ${response.status} ${responseText}`)
  }
}

async function sendWhatsAppReminder(phone: string, message: string) {
  const token = process.env.WHATSAPP_TOKEN
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID

  if (!token || !phoneNumberId) {
    throw new Error('WHATSAPP_TOKEN and WHATSAPP_PHONE_NUMBER_ID are required for WhatsApp reminders')
  }

  const response = await fetch(`https://graph.facebook.com/v22.0/${phoneNumberId}/messages`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${token}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: phone,
      type: 'text',
      text: { body: message },
    }),
  })

  if (!response.ok) {
    const responseText = await response.text()
    throw new Error(`WhatsApp API failed: ${response.status} ${responseText}`)
  }
}

async function markReminderAsSent(appointmentId: string, tenantId: string) {
  const supabase = createServiceRoleClient()
  const { error } = await supabase
    .from('appointments')
    .update({ reminder_sent_at: new Date().toISOString() })
    .eq('id', appointmentId)
    .eq('tenant_id', tenantId)
    .is('reminder_sent_at', null)

  if (error) {
    throw new Error(`Failed to mark reminder as sent for appointment ${appointmentId}: ${error.message}`)
  }
}

function shouldSendChannel(channel: ReminderChannel, channels: ReminderChannel[]) {
  return channels.includes(channel)
}

async function dispatchReminder(
  appointment: AppointmentReminderRow,
  payload: AppointmentReminderPayload
) {
  const channels = payload.channels?.length ? payload.channels : (['email', 'whatsapp'] as ReminderChannel[])
  const recipients = buildReminderRecipients(appointment)
  const message = buildReminderMessage(appointment)
  let sentCount = 0

  if (shouldSendChannel('email', channels) && recipients.email) {
    await sendEmailReminder(recipients.email, message)
    sentCount += 1
  }

  if (shouldSendChannel('whatsapp', channels) && recipients.whatsapp) {
    await sendWhatsAppReminder(recipients.whatsapp, message)
    sentCount += 1
  }

  return sentCount
}

export async function runAppointmentRemindersJob(
  payload: AppointmentReminderPayload
): Promise<AppointmentReminderJobSummary> {
  return triggerJob<AppointmentReminderPayload, AppointmentReminderJobSummary>({
    jobName: 'appointment-reminders',
    payload,
    context: {
      tenantId: payload.tenantId,
      actorId: payload.initiatedBy ?? null,
      reason: payload.reason ?? 'scheduled-reminder-dispatch',
      tags: {
        source: 'phase16',
      },
    },
    maxAttempts: 3,
    initialBackoffMs: 1500,
    execute: async input => {
      const appointments = await fetchAppointmentsForReminder(input)

      const summary: AppointmentReminderJobSummary = {
        processed: 0,
        remindersSent: 0,
        skipped: 0,
        failed: 0,
        failures: [],
      }

      for (const appointment of appointments) {
        summary.processed += 1

        const dispatchPayload = {
          ...input,
          appointmentId: appointment.id,
        }

        try {
          const dispatchResult = await triggerJob({
            jobName: 'appointment-reminder-dispatch',
            payload: sanitizeJobData(dispatchPayload),
            context: {
              tenantId: input.tenantId,
              actorId: input.initiatedBy ?? null,
              reason: 'dispatch-single-reminder',
              tags: {
                appointment_id: appointment.id,
              },
            },
            maxAttempts: 2,
            initialBackoffMs: 1000,
            execute: async () => {
              if (input.dryRun) {
                return 0
              }

              return dispatchReminder(appointment, input)
            },
          })

          const remindersSent = dispatchResult.result ?? 0

          if (remindersSent === 0) {
            summary.skipped += 1
            continue
          }

          summary.remindersSent += remindersSent
          await markReminderAsSent(appointment.id, input.tenantId)
        } catch (error) {
          summary.failed += 1
          summary.failures.push({
            appointmentId: appointment.id,
            message: error instanceof Error ? error.message : 'Reminder dispatch failed',
          })
        }
      }

      return summary
    },
  }).then(jobResult => jobResult.result as AppointmentReminderJobSummary)
}
