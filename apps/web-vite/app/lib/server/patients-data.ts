/**
 * Server-only patient data helpers for web-vite (TanStack Start).
 *
 * Adapted from the legacy Next.js patient data layer.
 * All queries explicitly scope data to the provided `tenantId` via
 * `.eq('tenant_id', tenantId)` to enforce tenant isolation at the
 * database query level (defense-in-depth alongside RLS).
 *
 * This file is server-only. Do not import it in client components.
 */

import { createRequestSupabaseServerClient } from '../supabase/request.server'
import { isSchemaMismatchError } from './schema-compat'
import type { CreatePatientInput } from '@khanect/data-layer'

interface PatientRow {
  id: string
  first_name: string | null
  last_name: string | null
  date_of_birth: string | null
  gender: string | null
  phone: string | null
  email: string | null
  abha_id: string | null
  address: string | null
  emergency_contact: string | null
  created_at: string
}

export interface FetchTenantPatientsParams {
  tenantId: string
  limit?: number
}

export interface FetchTenantPatientsResult {
  patients: Array<{
    id: string
    first_name: string
    last_name: string
    date_of_birth: string | undefined
    gender: string | undefined
    phone: string | undefined
    email: string | undefined
    abha_id: string | undefined
    created_at: string
  }>
  warning?: string
}

export interface FetchTenantPatientByIdParams {
  tenantId: string
  id: string
}

/**
 * Returns patients list scoped to the given tenantId.
 *
 * Throws if `tenantId` is empty.
 */
export async function fetchTenantPatients({
  tenantId,
  limit = 500,
}: FetchTenantPatientsParams): Promise<FetchTenantPatientsResult> {
  if (!tenantId) {
    throw new Error('tenantId is required for patient queries')
  }

  const supabase = await createRequestSupabaseServerClient()

  const { data, error } = await supabase
    .from('patients')
    .select('id, first_name, last_name, date_of_birth, gender, phone, email, abha_id, created_at')
    .eq('tenant_id', tenantId)
    .order('first_name', { ascending: true })
    .limit(limit)

  if (error) {
    if (isSchemaMismatchError(error)) {
      return {
        patients: [],
        warning: 'Patient records are not available in this environment yet.',
      }
    }
    throw new Error(`Failed to fetch patients: ${error.message}`)
  }

  const rows = (data ?? []) as PatientRow[]
  return {
    patients: rows.map((row) => ({
      id: row.id,
      first_name: row.first_name ?? '',
      last_name: row.last_name ?? '',
      date_of_birth: row.date_of_birth ?? undefined,
      gender: row.gender ?? undefined,
      phone: row.phone ?? undefined,
      email: row.email ?? undefined,
      abha_id: row.abha_id ?? undefined,
      created_at: row.created_at,
    })),
  }
}

/**
 * Returns a single patient by ID, scoped to the given tenantId.
 *
 * Throws if `tenantId` is empty or if patient not found.
 */
export async function fetchTenantPatientById({
  tenantId,
  id,
}: FetchTenantPatientByIdParams): Promise<{
  id: string
  first_name: string
  last_name: string
  date_of_birth: string | undefined
  gender: string | undefined
  phone: string | undefined
  email: string | undefined
  abha_id: string | undefined
  created_at: string
  address: string | undefined
  emergency_contact: string | undefined
}> {
  if (!tenantId) {
    throw new Error('tenantId is required for patient queries')
  }
  if (!id) {
    throw new Error('patient id is required')
  }

  const supabase = await createRequestSupabaseServerClient()

  const { data, error } = await supabase
    .from('patients')
    .select(
      'id, first_name, last_name, date_of_birth, gender, phone, email, abha_id, address, emergency_contact, created_at',
    )
    .eq('tenant_id', tenantId)
    .eq('id', id)
    .single()

  if (error) {
    throw new Error(`Failed to fetch patient: ${error.message}`)
  }

  if (!data) {
    throw new Error('Patient not found')
  }

  const row = data as PatientRow
  return {
    id: row.id,
    first_name: row.first_name ?? '',
    last_name: row.last_name ?? '',
    date_of_birth: row.date_of_birth ?? undefined,
    gender: row.gender ?? undefined,
    phone: row.phone ?? undefined,
    email: row.email ?? undefined,
    abha_id: row.abha_id ?? undefined,
    created_at: row.created_at,
    address: row.address ?? undefined,
    emergency_contact: row.emergency_contact ?? undefined,
  }
}

/**
 * Inserts a new patient record scoped to the given tenantId.
 *
 * Tenant isolation is enforced by explicitly setting tenant_id on insert
 * (defense-in-depth alongside RLS).
 */
export async function insertTenantPatient({
  tenantId,
  data,
}: {
  tenantId: string
  data: CreatePatientInput
}) {
  if (!tenantId) {
    throw new Error('tenantId is required for patient insert')
  }

  const supabase = await createRequestSupabaseServerClient()

  const { data: patient, error } = await supabase
    .from('patients')
    .insert({ ...data, tenant_id: tenantId })
    .select()
    .single()

  if (error) throw new Error(`Failed to create patient: ${error.message}`)
  return patient
}

