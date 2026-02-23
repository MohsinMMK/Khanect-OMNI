import type { PostgrestError } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { normalizeRole } from '@/lib/auth/rbac'
import { recordAuditEvent } from '@/middleware/audit'
import { createClient } from '@/lib/supabase/server'

type ServerSupabaseClient = Awaited<ReturnType<typeof createClient>>
type JsonErrorStatus = 400 | 401 | 403 | 500
type PatientAction = 'read' | 'create'

interface ProfileRow {
  role: string | null
  tenant_id: string | null
  is_super_admin: boolean | null
}

const PATIENT_READ_ROLES = new Set([
  'admin',
  'accounts',
  'it',
  'supervisor',
  'manager',
  'staff',
  'provider',
  'doctor',
  'medical',
  'nursing',
  'emergency',
  'dietician',
  'clinician',
])

const PATIENT_CREATE_ROLES = new Set([
  'admin',
  'supervisor',
  'manager',
  'provider',
  'doctor',
  'medical',
  'nursing',
  'emergency',
  'clinician',
])

const RESERVED_PATIENT_FIELDS = new Set([
  'id',
  'created_at',
  'updated_at',
  'deleted_at',
  'created_by',
  'updated_by',
])

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function jsonError(status: JsonErrorStatus, code: string, message: string) {
  return NextResponse.json({ error: { code, message } }, { status })
}

function isMissingRelationError(error: PostgrestError | null): boolean {
  if (!error) {
    return false
  }

  return (
    error.code === '42P01' ||
    error.message.toLowerCase().includes('relation') ||
    error.message.toLowerCase().includes('does not exist')
  )
}

function canAccessPatients(profile: ProfileRow, action: PatientAction): boolean {
  if (profile.is_super_admin) {
    return true
  }

  const role = normalizeRole(profile.role)
  if (!role) {
    return false
  }

  return action === 'read' ? PATIENT_READ_ROLES.has(role) : PATIENT_CREATE_ROLES.has(role)
}

function sanitizeCreatePayload(payload: Record<string, unknown>): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {}

  for (const [key, value] of Object.entries(payload)) {
    if (RESERVED_PATIENT_FIELDS.has(key) || key === 'tenant_id') {
      continue
    }

    sanitized[key] = typeof value === 'string' ? value.trim() : value
  }

  return sanitized
}

function buildActor(userId: string | null, profile: ProfileRow | null) {
  return {
    id: userId,
    role: profile?.role ?? null,
    is_super_admin: profile?.is_super_admin ?? null,
  }
}

async function fetchProfile(supabase: ServerSupabaseClient, userId: string) {
  return supabase
    .from('profiles')
    .select('role, tenant_id, is_super_admin')
    .eq('id', userId)
    .maybeSingle<ProfileRow>()
}

export async function GET(request: Request) {
  const supabase = await createClient()
  const action = 'patients.read'
  const resource = 'patients'

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    await recordAuditEvent(
      {
        actor: buildActor(null, null),
        tenant: { id: null },
        action,
        resource,
        metadata: { reason: 'unauthenticated' },
        outcome: 'denied',
      },
      { supabase }
    )

    return jsonError(401, 'UNAUTHORIZED', 'Authentication required')
  }

  const { data: profile, error: profileError } = await fetchProfile(supabase, user.id)

  if (profileError) {
    await recordAuditEvent(
      {
        actor: buildActor(user.id, null),
        tenant: { id: null },
        action,
        resource,
        metadata: {
          reason: 'profile_lookup_failed',
          error_code: profileError.code ?? null,
          missing_relation: isMissingRelationError(profileError),
        },
        outcome: 'failure',
      },
      { supabase }
    )

    return jsonError(500, 'INTERNAL_ERROR', 'Internal server error')
  }

  if (!profile) {
    await recordAuditEvent(
      {
        actor: buildActor(user.id, null),
        tenant: { id: null },
        action,
        resource,
        metadata: { reason: 'profile_not_found' },
        outcome: 'denied',
      },
      { supabase }
    )

    return jsonError(403, 'FORBIDDEN', 'Access denied')
  }

  if (!canAccessPatients(profile, 'read')) {
    await recordAuditEvent(
      {
        actor: buildActor(user.id, profile),
        tenant: { id: profile.tenant_id },
        action,
        resource,
        metadata: { reason: 'role_not_allowed' },
        outcome: 'denied',
      },
      { supabase }
    )

    return jsonError(403, 'FORBIDDEN', 'Access denied')
  }

  const { searchParams } = new URL(request.url)
  const requestedTenantId = searchParams.get('tenant_id')
  const rawLimit = searchParams.get('limit')
  const rawOffset = searchParams.get('offset')

  const limit = rawLimit ? Number(rawLimit) : 50
  const offset = rawOffset ? Number(rawOffset) : 0

  if (!Number.isInteger(limit) || limit < 1 || limit > 200 || !Number.isInteger(offset) || offset < 0) {
    await recordAuditEvent(
      {
        actor: buildActor(user.id, profile),
        tenant: { id: profile.tenant_id },
        action,
        resource,
        metadata: {
          reason: 'invalid_pagination',
          limit: rawLimit,
          offset: rawOffset,
        },
        outcome: 'denied',
      },
      { supabase }
    )

    return jsonError(400, 'BAD_REQUEST', 'Invalid query parameters')
  }

  let tenantId = requestedTenantId
  if (!profile.is_super_admin) {
    if (!profile.tenant_id) {
      await recordAuditEvent(
        {
          actor: buildActor(user.id, profile),
          tenant: { id: null },
          action,
          resource,
          metadata: { reason: 'missing_tenant_context' },
          outcome: 'denied',
        },
        { supabase }
      )

      return jsonError(403, 'FORBIDDEN', 'Access denied')
    }

    if (requestedTenantId && requestedTenantId !== profile.tenant_id) {
      await recordAuditEvent(
        {
          actor: buildActor(user.id, profile),
          tenant: { id: profile.tenant_id },
          action,
          resource,
          metadata: { reason: 'cross_tenant_read_attempt' },
          outcome: 'denied',
        },
        { supabase }
      )

      return jsonError(403, 'FORBIDDEN', 'Access denied')
    }

    tenantId = profile.tenant_id
  }

  let query = supabase.from('patients').select('*').range(offset, offset + limit - 1)
  if (tenantId) {
    query = query.eq('tenant_id', tenantId)
  }

  const { data: patients, error: patientsError } = await query

  if (patientsError) {
    await recordAuditEvent(
      {
        actor: buildActor(user.id, profile),
        tenant: { id: profile.tenant_id },
        action,
        resource,
        metadata: {
          reason: 'patients_read_failed',
          error_code: patientsError.code ?? null,
          missing_relation: isMissingRelationError(patientsError),
        },
        outcome: 'failure',
      },
      { supabase }
    )

    return jsonError(500, 'INTERNAL_ERROR', 'Internal server error')
  }

  await recordAuditEvent(
    {
      actor: buildActor(user.id, profile),
      tenant: { id: tenantId ?? profile.tenant_id ?? null },
      action,
      resource,
      metadata: {
        limit,
        offset,
        result_count: Array.isArray(patients) ? patients.length : 0,
      },
      outcome: 'success',
    },
    { supabase }
  )

  return NextResponse.json({ data: patients ?? [] })
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const action = 'patients.create'
  const resource = 'patients'

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    await recordAuditEvent(
      {
        actor: buildActor(null, null),
        tenant: { id: null },
        action,
        resource,
        metadata: { reason: 'unauthenticated' },
        outcome: 'denied',
      },
      { supabase }
    )

    return jsonError(401, 'UNAUTHORIZED', 'Authentication required')
  }

  const { data: profile, error: profileError } = await fetchProfile(supabase, user.id)

  if (profileError) {
    await recordAuditEvent(
      {
        actor: buildActor(user.id, null),
        tenant: { id: null },
        action,
        resource,
        metadata: {
          reason: 'profile_lookup_failed',
          error_code: profileError.code ?? null,
          missing_relation: isMissingRelationError(profileError),
        },
        outcome: 'failure',
      },
      { supabase }
    )

    return jsonError(500, 'INTERNAL_ERROR', 'Internal server error')
  }

  if (!profile) {
    await recordAuditEvent(
      {
        actor: buildActor(user.id, null),
        tenant: { id: null },
        action,
        resource,
        metadata: { reason: 'profile_not_found' },
        outcome: 'denied',
      },
      { supabase }
    )

    return jsonError(403, 'FORBIDDEN', 'Access denied')
  }

  if (!canAccessPatients(profile, 'create')) {
    await recordAuditEvent(
      {
        actor: buildActor(user.id, profile),
        tenant: { id: profile.tenant_id },
        action,
        resource,
        metadata: { reason: 'role_not_allowed' },
        outcome: 'denied',
      },
      { supabase }
    )

    return jsonError(403, 'FORBIDDEN', 'Access denied')
  }

  let requestBody: unknown
  try {
    requestBody = await request.json()
  } catch {
    await recordAuditEvent(
      {
        actor: buildActor(user.id, profile),
        tenant: { id: profile.tenant_id },
        action,
        resource,
        metadata: { reason: 'invalid_json' },
        outcome: 'denied',
      },
      { supabase }
    )

    return jsonError(400, 'BAD_REQUEST', 'Invalid JSON body')
  }

  if (!isPlainObject(requestBody)) {
    await recordAuditEvent(
      {
        actor: buildActor(user.id, profile),
        tenant: { id: profile.tenant_id },
        action,
        resource,
        metadata: { reason: 'invalid_payload_shape' },
        outcome: 'denied',
      },
      { supabase }
    )

    return jsonError(400, 'BAD_REQUEST', 'Invalid request body')
  }

  const requestedTenantId =
    typeof requestBody.tenant_id === 'string' && requestBody.tenant_id.trim().length > 0
      ? requestBody.tenant_id.trim()
      : null

  let targetTenantId = requestedTenantId
  if (!profile.is_super_admin) {
    if (!profile.tenant_id) {
      await recordAuditEvent(
        {
          actor: buildActor(user.id, profile),
          tenant: { id: null },
          action,
          resource,
          metadata: { reason: 'missing_tenant_context' },
          outcome: 'denied',
        },
        { supabase }
      )

      return jsonError(403, 'FORBIDDEN', 'Access denied')
    }

    if (requestedTenantId && requestedTenantId !== profile.tenant_id) {
      await recordAuditEvent(
        {
          actor: buildActor(user.id, profile),
          tenant: { id: profile.tenant_id },
          action,
          resource,
          metadata: { reason: 'cross_tenant_create_attempt' },
          outcome: 'denied',
        },
        { supabase }
      )

      return jsonError(403, 'FORBIDDEN', 'Access denied')
    }

    targetTenantId = profile.tenant_id
  } else if (!targetTenantId) {
    targetTenantId = profile.tenant_id
  }

  if (!targetTenantId) {
    await recordAuditEvent(
      {
        actor: buildActor(user.id, profile),
        tenant: { id: null },
        action,
        resource,
        metadata: { reason: 'missing_target_tenant' },
        outcome: 'denied',
      },
      { supabase }
    )

    return jsonError(400, 'BAD_REQUEST', 'tenant_id is required')
  }

  const insertPayload = sanitizeCreatePayload(requestBody)
  insertPayload.tenant_id = targetTenantId

  if (Object.keys(insertPayload).length <= 1) {
    await recordAuditEvent(
      {
        actor: buildActor(user.id, profile),
        tenant: { id: targetTenantId },
        action,
        resource,
        metadata: { reason: 'empty_payload' },
        outcome: 'denied',
      },
      { supabase }
    )

    return jsonError(400, 'BAD_REQUEST', 'No patient fields provided')
  }

  const { data: createdPatient, error: createError } = await supabase
    .from('patients')
    .insert(insertPayload)
    .select('*')
    .maybeSingle<Record<string, unknown>>()

  if (createError) {
    await recordAuditEvent(
      {
        actor: buildActor(user.id, profile),
        tenant: { id: targetTenantId },
        action,
        resource,
        metadata: {
          reason: 'patients_create_failed',
          error_code: createError.code ?? null,
          missing_relation: isMissingRelationError(createError),
        },
        outcome: 'failure',
      },
      { supabase }
    )

    return jsonError(500, 'INTERNAL_ERROR', 'Internal server error')
  }

  const resourceId =
    createdPatient && typeof createdPatient.id === 'string' ? (createdPatient.id as string) : null

  await recordAuditEvent(
    {
      actor: buildActor(user.id, profile),
      tenant: { id: targetTenantId },
      action,
      resource,
      resource_id: resourceId,
      metadata: {
        created: Boolean(createdPatient),
      },
      outcome: 'success',
    },
    { supabase }
  )

  return NextResponse.json({ data: createdPatient ?? null }, { status: 201 })
}
