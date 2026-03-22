import type { SupabaseClient } from '@supabase/supabase-js'
import { normalizeAccessRole } from '@/lib/auth/role-capabilities'
import {
  OpenFgaAdminClient,
  dedupeTupleKeys,
  type OpenFgaTupleDiff,
  type OpenFgaTupleKey,
} from './openfga-admin-client'

export interface TenantMembershipRecord {
  tenantId: string
  userId: string
  role: string | null
}

export interface PatientTupleRecord {
  tenantId: string
  patientId: string
  selfUserId?: string | null
  assignedProviderIds?: readonly string[]
}

export interface AppointmentTupleRecord {
  tenantId: string
  appointmentId: string
  patientId: string
  assignedProviderId?: string | null
}

const ROLE_TO_RELATION = new Map<string, string>([
  ['admin', 'admin'],
  ['tenant_admin', 'admin'],
  ['super_admin', 'admin'],
  ['accounts', 'admin'],
  ['it', 'admin'],
  ['supervisor', 'admin'],
  ['manager', 'admin'],
  ['provider', 'provider'],
  ['doctor', 'provider'],
  ['medical', 'provider'],
  ['nursing', 'provider'],
  ['emergency', 'provider'],
  ['dietician', 'provider'],
  ['clinician', 'provider'],
  ['receptionist', 'receptionist'],
  ['front_desk', 'receptionist'],
  ['frontdesk', 'receptionist'],
  ['registration', 'receptionist'],
  ['staff', 'receptionist'],
  ['fulfillment', 'fulfillment'],
  ['service', 'fulfillment'],
  ['pharmacy', 'fulfillment'],
  ['diagnostic', 'fulfillment'],
  ['lab', 'fulfillment'],
  ['facilities', 'fulfillment'],
  ['housekeeping', 'fulfillment'],
  ['maintenance', 'fulfillment'],
  ['security', 'fulfillment'],
  ['ambulance', 'fulfillment'],
  ['patient', 'patient'],
])

function toUserObject(userId: string): string {
  return `user:${userId}`
}

function toTenantObject(tenantId: string): string {
  return `tenant:${tenantId}`
}

function toPatientObject(patientId: string): string {
  return `patient:${patientId}`
}

function toAppointmentObject(appointmentId: string): string {
  return `appointment:${appointmentId}`
}

function toTenantRoleRelation(role: string | null | undefined): string | null {
  const normalizedRole = normalizeAccessRole(role)
  if (!normalizedRole) return null
  return ROLE_TO_RELATION.get(normalizedRole) ?? null
}

function filterStringValues(values: readonly (string | null | undefined)[]): string[] {
  return values
    .map((value) => value?.trim())
    .filter((value): value is string => Boolean(value))
}

export function buildTenantMembershipTupleKeys(
  memberships: readonly TenantMembershipRecord[]
): OpenFgaTupleKey[] {
  const tupleKeys: OpenFgaTupleKey[] = []

  for (const membership of memberships) {
    const tenantObject = toTenantObject(membership.tenantId)
    const userObject = toUserObject(membership.userId)

    tupleKeys.push({
      user: userObject,
      relation: 'member',
      object: tenantObject,
    })

    const roleRelation = toTenantRoleRelation(membership.role)
    if (roleRelation) {
      tupleKeys.push({
        user: userObject,
        relation: roleRelation,
        object: tenantObject,
      })
    }
  }

  return dedupeTupleKeys(tupleKeys)
}

export function buildPatientTupleKeys(record: PatientTupleRecord): OpenFgaTupleKey[] {
  const patientObject = toPatientObject(record.patientId)
  const tenantObject = toTenantObject(record.tenantId)
  const tupleKeys: OpenFgaTupleKey[] = [
    {
      user: patientObject,
      relation: 'tenant',
      object: tenantObject,
    },
  ]

  const selfUserId = record.selfUserId?.trim()
  if (selfUserId) {
    tupleKeys.push({
      user: toUserObject(selfUserId),
      relation: 'self_user',
      object: patientObject,
    })
  }

  for (const providerId of filterStringValues(record.assignedProviderIds ?? [])) {
    tupleKeys.push({
      user: toUserObject(providerId),
      relation: 'assigned_provider',
      object: patientObject,
    })
  }

  return dedupeTupleKeys(tupleKeys)
}

export function buildAppointmentTupleKeys(record: AppointmentTupleRecord): OpenFgaTupleKey[] {
  const appointmentObject = toAppointmentObject(record.appointmentId)
  const tupleKeys: OpenFgaTupleKey[] = [
    {
      user: appointmentObject,
      relation: 'tenant',
      object: toTenantObject(record.tenantId),
    },
    {
      user: toPatientObject(record.patientId),
      relation: 'patient',
      object: appointmentObject,
    },
  ]

  const assignedProviderId = record.assignedProviderId?.trim()
  if (assignedProviderId) {
    tupleKeys.push({
      user: toUserObject(assignedProviderId),
      relation: 'assigned_provider',
      object: appointmentObject,
    })
  }

  return dedupeTupleKeys(tupleKeys)
}

async function findAssignedProviderIdsForPatient(
  supabase: SupabaseClient,
  tenantId: string,
  patientId: string
): Promise<string[]> {
  const { data, error } = await supabase
    .from('appointments')
    .select('provider_id')
    .eq('tenant_id', tenantId)
    .eq('patient_id', patientId)

  if (error) {
    throw new Error(`Failed to load patient providers for tuple sync: ${error.message}`)
  }

  return filterStringValues((data ?? []).map((row) => row.provider_id as string | null))
}

export async function syncPatientTupleGraph(params: {
  supabase: SupabaseClient
  tenantId: string
  patientId: string
  adminClient?: OpenFgaAdminClient
}): Promise<OpenFgaTupleDiff> {
  const adminClient = params.adminClient ?? new OpenFgaAdminClient()
  const assignedProviderIds = await findAssignedProviderIdsForPatient(
    params.supabase,
    params.tenantId,
    params.patientId
  )

  return adminClient.replaceTuplesForObject(
    toPatientObject(params.patientId),
    buildPatientTupleKeys({
      tenantId: params.tenantId,
      patientId: params.patientId,
      assignedProviderIds,
    })
  )
}

export async function syncAppointmentTupleGraph(params: {
  tenantId: string
  appointmentId: string
  patientId: string
  assignedProviderId?: string | null
  adminClient?: OpenFgaAdminClient
}): Promise<OpenFgaTupleDiff> {
  const adminClient = params.adminClient ?? new OpenFgaAdminClient()

  return adminClient.replaceTuplesForObject(
    toAppointmentObject(params.appointmentId),
    buildAppointmentTupleKeys({
      tenantId: params.tenantId,
      appointmentId: params.appointmentId,
      patientId: params.patientId,
      assignedProviderId: params.assignedProviderId,
    })
  )
}

export async function removeTupleObject(params: {
  object: string
  adminClient?: OpenFgaAdminClient
}): Promise<OpenFgaTupleDiff> {
  const adminClient = params.adminClient ?? new OpenFgaAdminClient()
  return adminClient.replaceTuplesForObject(params.object, [])
}

export function toOpenFgaPatientObject(patientId: string): string {
  return toPatientObject(patientId)
}

export function toOpenFgaAppointmentObject(appointmentId: string): string {
  return toAppointmentObject(appointmentId)
}
