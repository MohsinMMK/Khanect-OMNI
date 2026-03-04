import type { AppointmentStatus } from '@khanect/shared'
import { authorizeAccess } from '@/lib/auth/openfga'
import { isPatientRole, isProviderRole } from '@/lib/auth/role-capabilities'
import { mapAppointmentRowToScheduleContract } from '@/lib/schedule/mapper'
import {
  createScheduleAppointment,
  listScheduleAppointments,
  parseCreateScheduleAppointment,
  parseUpdateScheduleAppointment,
  updateScheduleAppointment,
} from '@/lib/schedule/service'
import type { TenantAccessContext } from '@/lib/auth/require-tenant-access'
import type { SupabaseClient } from '@supabase/supabase-js'

function toAccessContext(
  supabase: SupabaseClient,
  tenantId: string,
  userId: string,
  role: string,
  patientId: string | null
): TenantAccessContext {
  return {
    supabase: supabase as TenantAccessContext['supabase'],
    userId,
    tenantId,
    role,
    patientId,
  }
}

export async function listScheduleEvents(
  supabase: SupabaseClient,
  tenantId: string,
  userId: string,
  role: string,
  patientId: string | null,
  input: Record<string, unknown>
) {
  const context = toAccessContext(supabase, tenantId, userId, role, patientId)

  const effectiveQuery: Record<string, unknown> = { ...input }
  if (isPatientRole(role)) {
    if (!patientId) throw new Error('FORBIDDEN:Patient account is not linked to a patient profile')
    effectiveQuery.patient_id = patientId
    delete effectiveQuery.provider_id
  } else if (isProviderRole(role) && !effectiveQuery.provider_id) {
    effectiveQuery.provider_id = userId
  }

  const result = await listScheduleAppointments(
    context,
    effectiveQuery as unknown as Parameters<typeof listScheduleAppointments>[1]
  )
  if (result.error) {
    throw new Error(`${result.error.code}:${result.error.message}`)
  }
  return result.data
}

export async function createScheduleEvent(
  supabase: SupabaseClient,
  tenantId: string,
  userId: string,
  role: string,
  patientId: string | null,
  input: Record<string, unknown>
) {
  const context = toAccessContext(supabase, tenantId, userId, role, patientId)

  let normalizedBody = input
  if (isPatientRole(role)) {
    if (!patientId) throw new Error('FORBIDDEN:Patient account is not linked to a patient profile')
    normalizedBody = { ...input, patient_id: patientId }
  } else if (isProviderRole(role)) {
    normalizedBody = { ...input, provider_id: input.provider_id ?? userId }
  }

  const parsedBody = parseCreateScheduleAppointment(normalizedBody)
  if (!parsedBody.success) {
    throw new Error(`VALIDATION_ERROR:${JSON.stringify(parsedBody.error)}`)
  }

  const bookingDecision = await authorizeAccess({
    action: 'appointment.book',
    userId,
    tenantId,
    role,
    patientId: parsedBody.data.patient_id,
    isPatientSelf: patientId === parsedBody.data.patient_id,
    isAssignedProvider: parsedBody.data.provider_id === userId,
  })
  if (!bookingDecision.allowed)
    throw new Error('FORBIDDEN:Access denied by authorization policy')

  const createResult = await createScheduleAppointment(context, parsedBody.data)

  if (createResult.kind === 'error') {
    throw new Error(`${createResult.error.code}:${createResult.error.message}`)
  }
  if (createResult.kind === 'conflict') {
    throw new Error(`APPOINTMENT_CONFLICT:Requested slot overlaps an existing appointment`)
  }

  return { data: mapAppointmentRowToScheduleContract(createResult.appointment) }
}

export async function updateScheduleEvent(
  supabase: SupabaseClient,
  tenantId: string,
  userId: string,
  role: string,
  patientId: string | null,
  appointmentId: string,
  input: Record<string, unknown>
) {
  const context = toAccessContext(supabase, tenantId, userId, role, patientId)

  // Verify appointment exists and check ownership
  const { data: appointmentRow, error: appointmentError } = await supabase
    .from('appointments')
    .select('id, patient_id, provider_id')
    .eq('id', appointmentId)
    .eq('tenant_id', tenantId)
    .single()

  if (appointmentError || !appointmentRow)
    throw new Error('Appointment not found')

  if (isPatientRole(role)) {
    if (!patientId || appointmentRow.patient_id !== patientId)
      throw new Error('FORBIDDEN:Insufficient permissions')
  }
  if (isProviderRole(role) && appointmentRow.provider_id !== userId)
    throw new Error('FORBIDDEN:Insufficient permissions')

  const updateDecision = await authorizeAccess({
    action: 'appointment.update',
    userId,
    tenantId,
    role,
    appointmentId,
    patientId: appointmentRow.patient_id ?? undefined,
    isPatientSelf: patientId === appointmentRow.patient_id,
    isAssignedProvider: appointmentRow.provider_id === userId,
  })
  if (!updateDecision.allowed)
    throw new Error('FORBIDDEN:Access denied by authorization policy')

  const parsedBody = parseUpdateScheduleAppointment(input)
  if (!parsedBody.success) {
    throw new Error(`VALIDATION_ERROR:${JSON.stringify(parsedBody.error)}`)
  }

  if (isPatientRole(role) && parsedBody.data.status && parsedBody.data.status !== 'cancelled') {
    throw new Error('FORBIDDEN:Patients can only cancel appointments')
  }

  const updateResult = await updateScheduleAppointment(context, appointmentId, parsedBody.data)
  if (updateResult.error) {
    throw new Error(`${updateResult.error.code}:${updateResult.error.message}`)
  }

  return { data: mapAppointmentRowToScheduleContract(updateResult.data) }
}

export async function setScheduleEventStatus(
  supabase: SupabaseClient,
  tenantId: string,
  userId: string,
  role: string,
  patientId: string | null,
  appointmentId: string,
  status: string
) {
  const context = toAccessContext(supabase, tenantId, userId, role, patientId)

  const { data: appointmentRow, error: appointmentError } = await supabase
    .from('appointments')
    .select('id, patient_id, provider_id')
    .eq('id', appointmentId)
    .eq('tenant_id', tenantId)
    .single()

  if (appointmentError || !appointmentRow)
    throw new Error('Appointment not found')

  if (isPatientRole(role)) {
    if (!patientId || appointmentRow.patient_id !== patientId)
      throw new Error('FORBIDDEN:Insufficient permissions')
  }
  if (isProviderRole(role) && appointmentRow.provider_id !== userId)
    throw new Error('FORBIDDEN:Insufficient permissions')

  const updateDecision = await authorizeAccess({
    action: 'appointment.update',
    userId,
    tenantId,
    role,
    appointmentId,
    patientId: appointmentRow.patient_id ?? undefined,
    isPatientSelf: patientId === appointmentRow.patient_id,
    isAssignedProvider: appointmentRow.provider_id === userId,
  })
  if (!updateDecision.allowed)
    throw new Error('FORBIDDEN:Access denied by authorization policy')

  if (isPatientRole(role) && status !== 'cancelled') {
    throw new Error('FORBIDDEN:Patients can only cancel appointments')
  }

  const updateResult = await updateScheduleAppointment(context, appointmentId, {
    status: status as AppointmentStatus,
  })
  if (updateResult.error) {
    throw new Error(`${updateResult.error.code}:${updateResult.error.message}`)
  }

  return { data: mapAppointmentRowToScheduleContract(updateResult.data) }
}
