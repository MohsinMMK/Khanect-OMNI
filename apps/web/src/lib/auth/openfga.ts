import { recordOpenFgaDecision } from '@/lib/auth/openfga-observability'

type EnforcementMode = 'disabled' | 'shadow' | 'enforce'

const DEFAULT_OPENFGA_REQUEST_TIMEOUT_MS = 2500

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
  requestTimeoutMs: number
  mode: EnforcementMode
}

function trimToUndefined(value: string | null | undefined): string | undefined {
  const normalized = value?.trim()
  return normalized ? normalized : undefined
}

function normalizeAuthorizationInput(input: AuthorizationInput): AuthorizationInput {
  return {
    ...input,
    role: trimToUndefined(input.role) ?? null,
    patientId: trimToUndefined(input.patientId),
    appointmentId: trimToUndefined(input.appointmentId),
  }
}

function parsePositiveInteger(
  value: string | null | undefined,
  fallback: number
): number {
  const normalized = value?.trim()
  if (!normalized) {
    return fallback
  }

  const parsed = Number(normalized)
  if (!Number.isInteger(parsed) || parsed <= 0) {
    return fallback
  }

  return parsed
}

function getConfig(): OpenFgaConfig {
  const mode = (process.env.OPENFGA_ENFORCEMENT_MODE ?? 'shadow').toLowerCase()
  const normalizedMode: EnforcementMode =
    mode === 'disabled' || mode === 'enforce' || mode === 'shadow' ? mode : 'shadow'

  return {
    apiUrl: trimToUndefined(process.env.OPENFGA_API_URL) ?? null,
    storeId: trimToUndefined(process.env.OPENFGA_STORE_ID) ?? null,
    authorizationModelId: trimToUndefined(process.env.OPENFGA_AUTHORIZATION_MODEL_ID) ?? null,
    apiToken: trimToUndefined(process.env.OPENFGA_API_TOKEN) ?? null,
    requestTimeoutMs: parsePositiveInteger(
      process.env.OPENFGA_REQUEST_TIMEOUT_MS,
      DEFAULT_OPENFGA_REQUEST_TIMEOUT_MS
    ),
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

function buildCheckUrl(config: OpenFgaConfig): string {
  const baseUrl = (config.apiUrl ?? '').replace(/\/+$/, '')
  return `${baseUrl}/stores/${encodeURIComponent(config.storeId ?? '')}/check`
}

function buildCheckHeaders(config: OpenFgaConfig): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'Cache-Control': 'no-cache, no-store, max-age=0, must-revalidate',
    Pragma: 'no-cache',
  }

  if (config.apiToken) {
    headers.Authorization = `Bearer ${config.apiToken}`
  }

  return headers
}

function isAbortError(error: unknown): boolean {
  return (
    error instanceof DOMException
      ? error.name === 'AbortError'
      : error instanceof Error && error.name === 'AbortError'
  )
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
  const tuples: OpenFgaTupleKey[] = []

  // Phase 19 validates the durable graph. The only intentional contextual
  // exception is patient self-access until a trustworthy self-user mapping
  // exists in durable sync inputs.
  if (input.patientId && input.isPatientSelf) {
    tuples.push({
      user: userObject,
      relation: 'self_user',
      object: toPatientObject(input.patientId),
    })
  }

  return tuples
}

async function runCheck(
  config: OpenFgaConfig,
  tupleKey: OpenFgaTupleKey,
  contextualTuples: OpenFgaTupleKey[]
): Promise<OpenFgaCheckResponse> {
  const endpoint = buildCheckUrl(config)
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), config.requestTimeoutMs)

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: buildCheckHeaders(config),
      body: JSON.stringify({
        authorization_model_id: config.authorizationModelId,
        tuple_key: tupleKey,
        contextual_tuples: {
          tuple_keys: contextualTuples,
        },
      }),
      cache: 'no-store',
      credentials: 'omit',
      redirect: 'error',
      signal: controller.signal,
    })

    if (!response.ok) {
      throw new Error(`openfga_http_${response.status}`)
    }

    const payload = (await response.json()) as OpenFgaCheckResponse
    return payload
  } catch (error) {
    if (isAbortError(error)) {
      throw new Error('openfga_timeout')
    }

    throw error
  } finally {
    clearTimeout(timeoutId)
  }
}

async function finalizeDecision(
  input: AuthorizationInput,
  decision: AuthorizationDecision
): Promise<AuthorizationDecision> {
  try {
    await recordOpenFgaDecision(input, decision)
  } catch {
    // Authorization behavior must not depend on the audit sink.
  }
  return decision
}

export async function authorizeAccess(input: AuthorizationInput): Promise<AuthorizationDecision> {
  const normalizedInput = normalizeAuthorizationInput(input)
  const config = getConfig()

  if (config.mode === 'disabled') {
    return finalizeDecision(normalizedInput, {
      allowed: true,
      mode: config.mode,
      source: 'fallback',
      reason: 'openfga_disabled',
    })
  }

  if (!isConfigured(config)) {
    if (config.mode === 'enforce') {
      return finalizeDecision(normalizedInput, {
        allowed: false,
        mode: config.mode,
        source: 'fallback',
        reason: 'openfga_not_configured',
      })
    }

    return finalizeDecision(normalizedInput, {
      allowed: true,
      mode: config.mode,
      source: 'fallback',
      reason: 'openfga_not_configured',
    })
  }

  try {
    const tupleKey = actionToTuple(normalizedInput.action, normalizedInput)
    const contextualTuples = buildContextualTuples(normalizedInput)

    const result = await runCheck(config, tupleKey, contextualTuples)
    if (result.allowed) {
      return finalizeDecision(normalizedInput, {
        allowed: true,
        mode: config.mode,
        source: 'openfga',
      })
    }

    if (config.mode === 'shadow') {
      return finalizeDecision(normalizedInput, {
        allowed: true,
        mode: config.mode,
        source: 'openfga',
        reason: 'shadow_mode_denied',
      })
    }

    return finalizeDecision(normalizedInput, {
      allowed: false,
      mode: config.mode,
      source: 'openfga',
      reason: 'openfga_denied',
    })
  } catch (error) {
    if (config.mode === 'enforce') {
      return finalizeDecision(normalizedInput, {
        allowed: false,
        mode: config.mode,
        source: 'openfga',
        reason: error instanceof Error ? error.message : 'openfga_error',
      })
    }

    return finalizeDecision(normalizedInput, {
      allowed: true,
      mode: config.mode,
      source: 'fallback',
      reason: error instanceof Error ? error.message : 'openfga_error',
    })
  }
}
