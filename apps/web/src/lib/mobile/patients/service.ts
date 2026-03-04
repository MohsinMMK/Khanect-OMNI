import type { SupabaseClient } from '@supabase/supabase-js'
import { authorizeAccess } from '@/lib/auth/openfga'
import {
  canEditClinicalPatientProfile,
  canRegisterPatients,
  isProviderRole,
} from '@/lib/auth/role-capabilities'

const CLINICAL_FIELDS = new Set(['blood_group', 'allergies'])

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
  return { data }
}

export async function updatePatient(
  supabase: SupabaseClient,
  tenantId: string,
  userId: string,
  role: string,
  selfPatientId: string | null,
  patientId: string,
  updates: Record<string, unknown>
) {
  const updateKeys = Object.keys(updates)
  if (updateKeys.length === 0) throw new Error('At least one field is required')

  const hasClinicalChange = updateKeys.some((key) => CLINICAL_FIELDS.has(key))
  const hasNonClinicalChange = updateKeys.some((key) => !CLINICAL_FIELDS.has(key))

  if (hasNonClinicalChange && !canRegisterPatients(role)) {
    throw new Error('FORBIDDEN:Insufficient permissions to update patient profile')
  }
  if (hasClinicalChange && !canEditClinicalPatientProfile(role)) {
    throw new Error('FORBIDDEN:Only providers can update clinical profile fields')
  }

  const assignedProvider = await isAssignedProviderForPatient(
    supabase,
    tenantId,
    patientId,
    userId,
    role
  )

  if (hasNonClinicalChange) {
    const profileDecision = await authorizeAccess({
      action: 'patient.edit_profile',
      userId,
      tenantId,
      role,
      patientId,
      isPatientSelf: selfPatientId === patientId,
      isAssignedProvider: assignedProvider,
    })
    if (!profileDecision.allowed)
      throw new Error('FORBIDDEN:Access denied by authorization policy')
  }

  if (hasClinicalChange) {
    const clinicalDecision = await authorizeAccess({
      action: 'patient.edit_clinical',
      userId,
      tenantId,
      role,
      patientId,
      isPatientSelf: selfPatientId === patientId,
      isAssignedProvider: assignedProvider,
    })
    if (!clinicalDecision.allowed)
      throw new Error('FORBIDDEN:Access denied by authorization policy')
  }

  const { data, error } = await supabase
    .from('patients')
    .update({ ...updates, updated_by: userId })
    .eq('id', patientId)
    .eq('tenant_id', tenantId)
    .select(
      'id, first_name, last_name, date_of_birth, gender, phone, email, address, emergency_contact_name, emergency_contact_phone, blood_group, allergies, created_at, updated_at'
    )
    .single()

  if (error || !data) throw new Error(error?.message ?? 'Failed to update patient')
  return { data }
}
