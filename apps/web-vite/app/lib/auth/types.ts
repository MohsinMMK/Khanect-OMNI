/**
 * Authorization types for OpenFGA integration.
 *
 * Aligned with config/openfga/authorization-model.fga
 */

export type EnforcementMode = "disabled" | "shadow" | "enforce";

export type AuthorizationAction =
  | "patient.read"
  | "patient.register"
  | "patient.edit_profile"
  | "patient.edit_clinical"
  | "appointment.book"
  | "appointment.update"
  | "report.upload"
  | "scan.lookup"
  | "inpatient.admit"
  | "inpatient.discharge"
  | "inpatient.bed.update";

export interface AuthorizationResource {
  type: "user" | "tenant" | "patient" | "appointment";
  id: string;
}

export interface AuthorizationInput {
  userId: string;
  tenantId: string;
  action: AuthorizationAction;
  resource: AuthorizationResource;
  patientId?: string;
  appointmentId?: string;
  isPatientSelf?: boolean;
  isAssignedProvider?: boolean;
}

export interface AuthorizationDecision {
  allowed: boolean;
  mode: EnforcementMode;
  source: "openfga" | "fallback" | "cache" | "circuit_breaker";
  reason?: string;
}

export interface AuthorizationContext {
  authorizationDecision: AuthorizationDecision;
}

export interface AuthorizationLogEntry {
  timestamp: string;
  userId: string;
  tenantId: string;
  action: AuthorizationAction;
  resource: AuthorizationResource;
  relation?: string;
  object?: string;
  decision: "allowed" | "denied";
  mode: EnforcementMode;
  source: "openfga" | "fallback" | "cache" | "circuit_breaker";
  wouldDeny?: boolean;
  mismatch?: boolean;
  durationMs?: number;
  cacheHit?: boolean;
  cacheMiss?: boolean;
  circuitBreakerState?: string;
}
