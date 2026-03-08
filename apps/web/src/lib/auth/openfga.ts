import { normalizeAccessRole } from '@/lib/auth/role-capabilities'
import { recordOpenFgaDecision } from '@/lib/auth/openfga-observability'

type EnforcementMode = 'disabled' | 'shadow' | 'enforce'

export type AuthorizationAction =
  | 'patient.read'
  | 'patient.register'
  | 'patient.edit_profile'
  | 'patient.edit_clinical'
  | 'appointment.book'
  | 'appointment.update'
  | 'report.upload'
  | 'scan.lookup'

export interface AuthorizationInput {
  action: AuthorizationAction
  userId: string
  tenantId: string
  role?: string | null
  patientId?: string
  appointmentId?: string
  isPatientSelf?: boolean
  isAssignedProvider?: boolean
}

export interface AuthorizationDecision {
  allowed: boolean
  mode: EnforcementMode
  source: 'openfga' | 'fallback'
  reason?: string
}

interface OpenFgaTupleKey {
  user: string
  relation: string
  object: string
}

interface OpenFgaCheckResponse {
  allowed: boolean
}

interface OpenFgaConfig {
  apiUrl: string | null
  storeId: string | null
  authorizationModelId: string | null
  apiToken: string | null
  mode: EnforcementMode
}

function getConfig(): OpenFgaConfig {
  const mode = (process.env.OPENFGA_ENFORCEMENT_MODE ?? 'shadow').toLowerCase()
  const normalizedMode: EnforcementMode =
    mode === 'disabled' || mode === 'enforce' || mode === 'shadow' ? mode : 'shadow'

  return {
    apiUrl: process.env.OPENFGA_API_URL ?? null,
    storeId: process.env.OPENFGA_STORE_ID ?? null,
    authorizationModelId: process.env.OPENFGA_AUTHORIZATION_MODEL_ID ?? null,
    apiToken: process.env.OPENFGA_API_TOKEN ?? null,
    mode: normalizedMode,
  }
}

function isConfigured(config: OpenFgaConfig): boolean {
  return Boolean(config.apiUrl && config.storeId && config.authorizationModelId)
}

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

function requireResourceId(
  value: string | undefined,
  resource: 'patient' | 'appointment'
): string {
  const normalized = value?.trim()
  if (!normalized) {
    throw new Error(`${resource}_id_required`)
  }

  return normalized
}

const ROLE_TO_RELATION = new Map<string, string>([
  ['admin', 'admin'], ['tenant_admin', 'admin'], ['super_admin', 'admin'],
  ['accounts', 'admin'], ['it', 'admin'], ['supervisor', 'admin'], ['manager', 'admin'],
  ['provider', 'provider'], ['doctor', 'provider'], ['medical', 'provider'],
  ['nursing', 'provider'], ['emergency', 'provider'], ['dietician', 'provider'], ['clinician', 'provider'],
  ['receptionist', 'receptionist'], ['front_desk', 'receptionist'],
  ['frontdesk', 'receptionist'], ['registration', 'receptionist'], ['staff', 'receptionist'],
  ['fulfillment', 'fulfillment'], ['service', 'fulfillment'], ['pharmacy', 'fulfillment'],
  ['diagnostic', 'fulfillment'], ['lab', 'fulfillment'],
  ['facilities', 'fulfillment'], ['housekeeping', 'fulfillment'], ['maintenance', 'fulfillment'],
  ['security', 'fulfillment'], ['ambulance', 'fulfillment'],
  ['patient', 'patient'],
])

function roleToTenantRelation(role: string | null | undefined): string | null {
  const normalizedRole = normalizeAccessRole(role)
  if (!normalizedRole) return null
  return ROLE_TO_RELATION.get(normalizedRole) ?? null
}

function actionToTuple(action: AuthorizationAction, input: AuthorizationInput): OpenFgaTupleKey {
  const user = toUserObject(input.userId)
  const tenant = toTenantObject(input.tenantId)

  switch (action) {
    case 'patient.read':
      return {
        user,
        relation: input.patientId ? 'can_read' : 'can_read_patient',
        object: input.patientId ? toPatientObject(requireResourceId(input.patientId, 'patient')) : tenant,
      }
    case 'patient.register':
      return { user, relation: 'can_register_patient', object: tenant }
    case 'patient.edit_profile':
      return {
        user,
        relation: 'can_update_profile',
        object: toPatientObject(requireResourceId(input.patientId, 'patient')),
      }
    case 'patient.edit_clinical':
      return {
        user,
        relation: 'can_edit_clinical',
        object: toPatientObject(requireResourceId(input.patientId, 'patient')),
      }
    case 'appointment.book':
      return input.patientId && input.isPatientSelf
        ? {
            user,
            relation: 'can_book_appointment',
            object: toPatientObject(requireResourceId(input.patientId, 'patient')),
          }
        : { user, relation: 'can_book_appointment', object: tenant }
    case 'appointment.update':
      return {
        user,
        relation: 'can_update',
        object: toAppointmentObject(requireResourceId(input.appointmentId, 'appointment')),
      }
    case 'report.upload':
      return { user, relation: 'can_upload_report', object: tenant }
    case 'scan.lookup':
      return { user, relation: 'can_scan_patient', object: tenant }
    default:
      return { user, relation: 'member', object: tenant }
  }
}

function buildContextualTuples(input: AuthorizationInput): OpenFgaTupleKey[] {
  const userObject = toUserObject(input.userId)
  const tenantObject = toTenantObject(input.tenantId)
  const tuples: OpenFgaTupleKey[] = [{ user: userObject, relation: 'member', object: tenantObject }]

  const tenantRole = roleToTenantRelation(input.role)
  if (tenantRole) {
    tuples.push({ user: userObject, relation: tenantRole, object: tenantObject })
  }

  if (input.patientId) {
    const patientObject = toPatientObject(input.patientId)
    tuples.push({ user: patientObject, relation: 'tenant', object: tenantObject })

    if (input.isPatientSelf) {
      tuples.push({ user: userObject, relation: 'self_user', object: patientObject })
    }

    if (input.isAssignedProvider) {
      tuples.push({ user: userObject, relation: 'assigned_provider', object: patientObject })
    }
  }

  if (input.appointmentId) {
    const appointmentObject = toAppointmentObject(input.appointmentId)
    tuples.push({ user: appointmentObject, relation: 'tenant', object: tenantObject })

    if (input.isAssignedProvider) {
      tuples.push({ user: userObject, relation: 'assigned_provider', object: appointmentObject })
    }

    if (input.patientId) {
      tuples.push({
        user: toPatientObject(input.patientId),
        relation: 'patient',
        object: appointmentObject,
      })
    }
  }

  return tuples
}

async function runCheck(
  config: OpenFgaConfig,
  tupleKey: OpenFgaTupleKey,
  contextualTuples: OpenFgaTupleKey[]
): Promise<OpenFgaCheckResponse> {
  const endpoint = `${(config.apiUrl ?? '').replace(/\/+$/, '')}/stores/${config.storeId}/check`

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  if (config.apiToken) {
    headers.Authorization = `Bearer ${config.apiToken}`
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      authorization_model_id: config.authorizationModelId,
      tuple_key: tupleKey,
      contextual_tuples: {
        tuple_keys: contextualTuples,
      },
    }),
    cache: 'no-store',
  })

  if (!response.ok) {
    throw new Error(`OpenFGA check failed with status ${response.status}`)
  }

  const payload = (await response.json()) as OpenFgaCheckResponse
  return payload
}

async function finalizeDecision(
  input: AuthorizationInput,
  decision: AuthorizationDecision
): Promise<AuthorizationDecision> {
  await recordOpenFgaDecision(input, decision)
  return decision
}

export async function authorizeAccess(input: AuthorizationInput): Promise<AuthorizationDecision> {
  const config = getConfig()

  if (config.mode === 'disabled') {
    return finalizeDecision(input, {
      allowed: true,
      mode: config.mode,
      source: 'fallback',
      reason: 'openfga_disabled',
    })
  }

  if (!isConfigured(config)) {
    if (config.mode === 'enforce') {
      return finalizeDecision(input, {
        allowed: false,
        mode: config.mode,
        source: 'fallback',
        reason: 'openfga_not_configured',
      })
    }

    return finalizeDecision(input, {
      allowed: true,
      mode: config.mode,
      source: 'fallback',
      reason: 'openfga_not_configured',
    })
  }

  try {
    const tupleKey = actionToTuple(input.action, input)
    const contextualTuples = buildContextualTuples(input)

    const result = await runCheck(config, tupleKey, contextualTuples)
    if (result.allowed) {
      return finalizeDecision(input, { allowed: true, mode: config.mode, source: 'openfga' })
    }

    if (config.mode === 'shadow') {
      return finalizeDecision(input, {
        allowed: true,
        mode: config.mode,
        source: 'openfga',
        reason: 'shadow_mode_denied',
      })
    }

    return finalizeDecision(input, {
      allowed: false,
      mode: config.mode,
      source: 'openfga',
      reason: 'openfga_denied',
    })
  } catch (error) {
    if (config.mode === 'enforce') {
      return finalizeDecision(input, {
        allowed: false,
        mode: config.mode,
        source: 'openfga',
        reason: error instanceof Error ? error.message : 'openfga_error',
      })
    }

    return finalizeDecision(input, {
      allowed: true,
      mode: config.mode,
      source: 'fallback',
      reason: error instanceof Error ? error.message : 'openfga_error',
    })
  }
}
