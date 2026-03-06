import type { SupabaseClient } from '@supabase/supabase-js'
import { APPOINTMENT_BOOKING_ROLES } from '@/lib/auth/role-capabilities'

export const MOBILE_SCHEDULE_VIEW_ROLES = [
  ...APPOINTMENT_BOOKING_ROLES,
  'patient',
  'fulfillment',
  'service',
  'pharmacy',
  'diagnostic',
  'lab',
  'facilities',
  'housekeeping',
  'maintenance',
  'security',
  'ambulance',
] as const

export const MOBILE_SCHEDULE_MUTATION_ROLES = [
  ...APPOINTMENT_BOOKING_ROLES,
  'patient',
] as const

interface GetAppointmentAuthorizationContextInput {
  supabase: SupabaseClient
  tenantId: string
  appointmentId: string
  userId: string
  selfPatientId: string | null
}

export async function getAppointmentAuthorizationContext({
  supabase,
  tenantId,
  appointmentId,
  userId,
  selfPatientId,
}: GetAppointmentAuthorizationContextInput) {
  const { data: appointmentRow, error } = await supabase
    .from('appointments')
    .select('id, patient_id, provider_id')
    .eq('id', appointmentId)
    .eq('tenant_id', tenantId)
    .single()

  if (error || !appointmentRow) {
    throw new Error('APPOINTMENT_NOT_FOUND:Appointment not found')
  }

  return {
    appointmentId,
    patientId: appointmentRow.patient_id ?? undefined,
    isPatientSelf: selfPatientId === appointmentRow.patient_id,
    isAssignedProvider: appointmentRow.provider_id === userId,
  }
}
