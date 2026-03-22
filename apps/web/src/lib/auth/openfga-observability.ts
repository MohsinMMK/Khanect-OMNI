import { logAuditEvent } from '@/lib/compliance/audit/audit-logger'
import { getCorrelationId } from '@/lib/errors/correlation'
import type { AuthorizationDecision, AuthorizationInput } from './openfga'

interface AuthorizationResourceContext {
  patientId?: string
  resourceId: string
  resourceType: 'tenant' | 'patient' | 'appointment'
}

type AuthorizationRolloutContext =
  | 'live_shadow'
  | 'shadow_fallback'
  | 'shadow_deny'
  | 'enforce_deny'

function trimToUndefined(value: string | undefined): string | undefined {
  const normalized = value?.trim()
  return normalized ? normalized : undefined
}

function getAuthorizationSurface(action: AuthorizationInput['action']): string {
  return action.split('.')[0] ?? action
}

function getResourceContext(input: AuthorizationInput): AuthorizationResourceContext {
  const patientId = trimToUndefined(input.patientId)
  const appointmentId = trimToUndefined(input.appointmentId)

  if (appointmentId) {
    return {
      patientId,
      resourceId: appointmentId,
      resourceType: 'appointment',
    }
  }

  if (patientId) {
    return {
      patientId,
      resourceId: patientId,
      resourceType: 'patient',
    }
  }

  return {
    resourceId: input.tenantId,
    resourceType: 'tenant',
  }
}

function getRolloutContext(decision: AuthorizationDecision): AuthorizationRolloutContext {
  if (decision.reason === 'shadow_mode_denied') {
    return 'shadow_deny'
  }

  if (decision.reason === 'openfga_denied') {
    return 'enforce_deny'
  }

  if (decision.source === 'fallback') {
    return 'shadow_fallback'
  }

  return 'live_shadow'
}

function getDecisionAction(decision: AuthorizationDecision): string | null {
  if (!decision.reason || decision.reason === 'openfga_disabled') {
    return null
  }

  if (decision.reason === 'shadow_mode_denied') {
    return 'openfga.shadow_deny'
  }

  if (decision.reason === 'openfga_denied') {
    return 'openfga.denied'
  }

  if (decision.source === 'fallback') {
    return 'openfga.fallback'
  }

  return 'openfga.error'
}

export async function recordOpenFgaDecision(
  input: AuthorizationInput,
  decision: AuthorizationDecision
): Promise<void> {
  const action = getDecisionAction(decision)
  if (!action) {
    return
  }

  const resource = getResourceContext(input)
  const rolloutContext = getRolloutContext(decision)

  await logAuditEvent({
    event_type: 'data_access',
    actor_id: input.userId,
    actor_type: 'user',
    tenant_id: input.tenantId,
    patient_id: resource.patientId,
    resource_type: resource.resourceType,
    resource_id: resource.resourceId,
    action,
    reason: decision.reason,
    metadata: {
      authorization_action: input.action,
      authorization_action_domain: getAuthorizationSurface(input.action),
      authorization_resource_type: resource.resourceType,
      authorization_rollout_context: rolloutContext,
      authorization_rollout_surface: input.action,
      correlation_id: getCorrelationId(),
      enforcement_mode: decision.mode,
      is_assigned_provider: Boolean(input.isAssignedProvider),
      is_patient_self: Boolean(input.isPatientSelf),
      openfga_reason: decision.reason ?? null,
      openfga_source: decision.source,
      openfga_rollout_mode: decision.mode,
      role: input.role ?? null,
    },
  })
}
