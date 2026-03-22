import type { SupabaseClient } from '@supabase/supabase-js'
import { authorizeAccess } from '@/lib/auth/openfga'
import { recordOpenFgaTupleSyncFailure } from '@/lib/auth/openfga-tuple-sync-failure'
import { syncPatientTupleGraph } from '@/lib/auth/openfga-tuple-sync'
import { isProviderRole } from '@/lib/auth/role-capabilities'
import { logAuditEvent } from '@/lib/compliance/audit/audit-logger'
import {
  CLINICAL_SUMMARY_CONSENT_CATEGORIES,
  verifyPatientClinicalSummaryConsent,
} from '@/lib/compliance/consent/consent-manager'

async function isAssignedProviderForPatient(
  supabase: SupabaseClient,
  tenantId: string,
  patientId: string,
  userId: string,
  role: string | null
): Promise<boolean> {
  if (!isProviderRole(role)) return false

  const { data, error } = await supabase
    .from('appointments')
    .select('id')
    .eq('tenant_id', tenantId)
    .eq('patient_id', patientId)
    .eq('provider_id', userId)
    .limit(1)

  if (error) return false
  return Boolean(data?.length)
}

function normalizeAllergies(value: unknown): string | null {
  if (typeof value === 'string' && value.trim().length > 0) {
    return value.trim()
  }

  if (Array.isArray(value)) {
    const entries = value
      .map((entry) => (typeof entry === 'string' ? entry.trim() : ''))
      .filter((entry) => entry.length > 0)
    return entries.length > 0 ? entries.join(', ') : null
  }

  return null
}

function toIsoDateLabel(value: string | null | undefined): string | null {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return date.toISOString().slice(0, 10)
}

function buildClinicalSummaryNarrative(input: {
  bloodGroup: string | null
  allergies: string | null
  latestVisitDate: string | null
  latestVisitReason: string | null
  latestDocumentTitle: string | null
  latestDocumentDate: string | null
}) {
  const sections = ['This summary explains information already recorded in your account.']

  if (input.bloodGroup) {
    sections.push(`Recorded blood group: ${input.bloodGroup}.`)
  }
  if (input.allergies) {
    sections.push(`Recorded allergies: ${input.allergies}.`)
  }
  if (input.latestVisitDate) {
    const visitReason = input.latestVisitReason ? ` for ${input.latestVisitReason}` : ''
    sections.push(`Most recent visit on ${input.latestVisitDate}${visitReason}.`)
  }
  if (input.latestDocumentTitle && input.latestDocumentDate) {
    sections.push(`Latest result or document: ${input.latestDocumentTitle} (${input.latestDocumentDate}).`)
  }
  sections.push('This information is read-only and is not a diagnosis or treatment recommendation.')

  return sections.join(' ')
}

async function syncPatientTuplesSafely(
  supabase: SupabaseClient,
  actorId: string,
  tenantId: string,
  patientId: string
): Promise<void> {
  try {
    await syncPatientTupleGraph({ supabase, tenantId, patientId })
  } catch (error) {
    await recordOpenFgaTupleSyncFailure({
      actorId,
      tenantId,
      patientId,
      resourceType: 'patient',
      resourceId: patientId,
      syncOperation: 'patient_graph_replace',
      error,
    })
  }
}

export async function listPatients(
  supabase: SupabaseClient,
  tenantId: string,
  userId: string,
  role: string,
  filters: { ward_id?: string; limit?: number; offset?: number }
) {
  const readDecision = await authorizeAccess({
    action: 'patient.read',
    userId,
    tenantId,
    role,
  })
  if (!readDecision.allowed) throw new Error('FORBIDDEN:Access denied by authorization policy')

  const limit = filters.limit || 50
  const offset = filters.offset || 0

  if (filters.ward_id) {
    const { data: beds } = await supabase
      .from('beds')
      .select('patient_id')
      .eq('ward_id', filters.ward_id)
      .eq('status', 'occupied')

    const patientIds = beds?.map((b) => b.patient_id).filter(Boolean) || []
    if (patientIds.length === 0) return { data: [], total: 0, offset, limit }

    const { data, error, count } = await supabase
      .from('patients')
      .select(
        'id, first_name, last_name, date_of_birth, phone, blood_group, allergies, created_at',
        { count: 'exact' }
      )
      .eq('tenant_id', tenantId)
      .in('id', patientIds)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) throw error
    return { data: data || [], total: count || 0, offset, limit }
  }

  const { data, error, count } = await supabase
    .from('patients')
    .select(
      'id, first_name, last_name, date_of_birth, phone, blood_group, allergies, created_at',
      { count: 'exact' }
    )
    .eq('tenant_id', tenantId)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) throw error
  return { data: data || [], total: count || 0, offset, limit }
}

export async function getPatient(
  supabase: SupabaseClient,
  tenantId: string,
  userId: string,
  role: string,
  selfPatientId: string | null,
  patientId: string
) {
  const assignedProvider = await isAssignedProviderForPatient(
    supabase,
    tenantId,
    patientId,
    userId,
    role
  )

  const readDecision = await authorizeAccess({
    action: 'patient.read',
    userId,
    tenantId,
    role,
    patientId,
    isPatientSelf: selfPatientId === patientId,
    isAssignedProvider: assignedProvider,
  })
  if (!readDecision.allowed) throw new Error('FORBIDDEN:Access denied by authorization policy')

  const { data: patient, error } = await supabase
    .from('patients')
    .select(
      'id, tenant_id, first_name, last_name, date_of_birth, phone, email, address, emergency_contact_name, emergency_contact_phone, blood_group, allergies, created_at, updated_at'
    )
    .eq('id', patientId)
    .eq('tenant_id', tenantId)
    .single()

  if (error || !patient) throw new Error('Patient not found')

  const [{ data: appointments }, { data: tasks }, { data: bed }] = await Promise.all([
    supabase
      .from('appointments')
      .select('id, scheduled_at, status, reason, notes')
      .eq('patient_id', patientId)
      .eq('tenant_id', tenantId)
      .order('scheduled_at', { ascending: false })
      .limit(10),
    supabase
      .from('tasks')
      .select('id, title, status, priority, due_at')
      .eq('tenant_id', tenantId)
      .eq('patient_id', patientId)
      .in('status', ['pending', 'in_progress'])
      .limit(20),
    supabase
      .from('beds')
      .select('id, bed_number, ward_id, status')
      .eq('patient_id', patientId)
      .eq('tenant_id', tenantId)
      .single(),
  ])

  return {
    data: {
      ...patient,
      appointments: appointments || [],
      tasks: tasks || [],
      currentBed: bed || null,
    },
  }
}

export async function getPatientClinicalSummary(
  supabase: SupabaseClient,
  tenantId: string,
  userId: string,
  role: string,
  selfPatientId: string | null,
  patientId: string
) {
  if (!selfPatientId || selfPatientId !== patientId) {
    throw new Error('FORBIDDEN:Clinical summary access is limited to your own records')
  }

  const readDecision = await authorizeAccess({
    action: 'patient.read',
    userId,
    tenantId,
    role,
    patientId,
    isPatientSelf: true,
    isAssignedProvider: false,
  })
  if (!readDecision.allowed) throw new Error('FORBIDDEN:Access denied by authorization policy')

  const consentVerification = await verifyPatientClinicalSummaryConsent(
    tenantId,
    patientId,
    userId
  )
  if (!consentVerification.valid || !consentVerification.consent_id) {
    throw new Error('FORBIDDEN:Clinical summary consent required')
  }

  const { data: patient, error: patientError } = await supabase
    .from('patients')
    .select('id, first_name, last_name, blood_group, allergies, updated_at')
    .eq('id', patientId)
    .eq('tenant_id', tenantId)
    .single()

  if (patientError || !patient) throw new Error('Patient not found')

  const { data: appointments, error: appointmentsError } = await supabase
    .from('appointments')
    .select('id, scheduled_at, status, reason')
    .eq('patient_id', patientId)
    .eq('tenant_id', tenantId)
    .order('scheduled_at', { ascending: false })
    .limit(5)

  if (appointmentsError) throw appointmentsError

  const { data: documents } = await supabase
    .from('documents')
    .select('id, title, mime_type, created_at')
    .eq('patient_id', patientId)
    .eq('tenant_id', tenantId)
    .order('created_at', { ascending: false })
    .limit(3)

  const recentVisits = (appointments || []).map((appointment) => ({
    id: appointment.id,
    scheduled_at: appointment.scheduled_at,
    status: appointment.status,
    reason: appointment.reason ?? null,
  }))

  const recentDocuments = (documents || []).map((document) => ({
    id: document.id,
    title: document.title,
    mime_type: document.mime_type ?? null,
    created_at: document.created_at,
  }))

  const allergies = normalizeAllergies(patient.allergies)
  const latestVisit = recentVisits[0]
  const latestDocument = recentDocuments[0]

  const summary = buildClinicalSummaryNarrative({
    bloodGroup: patient.blood_group ?? null,
    allergies,
    latestVisitDate: toIsoDateLabel(latestVisit?.scheduled_at),
    latestVisitReason: latestVisit?.reason ?? null,
    latestDocumentTitle: latestDocument?.title ?? null,
    latestDocumentDate: toIsoDateLabel(latestDocument?.created_at),
  })

  try {
    await logAuditEvent({
      event_type: 'data_access',
      actor_id: userId,
      actor_type: 'user',
      tenant_id: tenantId,
      patient_id: patientId,
      resource_type: 'patient_clinical_summary',
      resource_id: patientId,
      action: 'read',
      reason: 'patient_self_clinical_summary',
      data_categories: CLINICAL_SUMMARY_CONSENT_CATEGORIES,
      consent_id: consentVerification.consent_id,
      metadata: {
        document_count: recentDocuments.length,
        recent_visit_count: recentVisits.length,
        summary_version: 'phase15-v1',
      },
    })
  } catch {
    // Audit failures must not widen access or break safe self-reads.
  }

  return {
    data: {
      patient_id: patient.id,
      display_name: `${patient.first_name} ${patient.last_name}`.trim(),
      summary,
      disclaimer: 'For information only. Contact your doctor for diagnosis or treatment changes.',
      blood_group: patient.blood_group ?? null,
      allergies,
      last_visit_at: latestVisit?.scheduled_at ?? null,
      recent_visits: recentVisits,
      recent_documents: recentDocuments,
      updated_at: patient.updated_at ?? null,
    },
  }
}

export async function createPatient(
  supabase: SupabaseClient,
  tenantId: string,
  userId: string,
  role: string,
  input: Record<string, unknown>
) {
  const registerDecision = await authorizeAccess({
    action: 'patient.register',
    userId,
    tenantId,
    role,
  })
  if (!registerDecision.allowed)
    throw new Error('FORBIDDEN:Access denied by authorization policy')

  const { data, error } = await supabase
    .from('patients')
    .insert({
      tenant_id: tenantId,
      first_name: input.first_name,
      last_name: input.last_name,
      date_of_birth: input.date_of_birth ?? null,
      gender: input.gender,
      phone: input.phone,
      email: input.email ?? null,
      address: input.address ?? null,
      emergency_contact_name: input.emergency_contact_name ?? null,
      emergency_contact_phone: input.emergency_contact_phone ?? null,
      blood_group: input.blood_group ?? null,
      allergies: input.allergies ?? null,
      created_by: userId,
      updated_by: userId,
    })
    .select(
      'id, first_name, last_name, date_of_birth, gender, phone, email, address, emergency_contact_name, emergency_contact_phone, blood_group, allergies, created_at, updated_at'
    )
    .single()

  if (error || !data) throw new Error(error?.message ?? 'Failed to create patient')

  await syncPatientTuplesSafely(supabase, userId, tenantId, data.id as string)
  return { data }
}
