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
  | "inpatient.bed.update"
  | "inpatient.icu.view"
  | "inpatient.icu.alarms.view"
  | "inpatient.icu.alarms.acknowledge"
  | "ot.read"
  | "ot.write"
  | "clinical.read"
  | "clinical.write"
  | "pharma.read"
  | "pharma.write"
  | "lab.read"
  | "lab.write"
  | "operations.read"
  | "operations.write"
  | "billing.read"
  | "billing.write"
  | "group.read"
  | "group.write"
  | "home_care.read"
  | "home_care.write"
  | "emergency.read"
  | "emergency.write"
  | "ambulance.read"
  | "ambulance.write"
  | "research.read"
  | "research.write"
  | "emr.read"
  | "emr.write"
  | "feedback.read"
  | "feedback.write"
  | "marketing.read"
  | "marketing.write"
  | "scale.read"
  | "scale.write"
  | "dental.read"
  | "dental.write"
  | "ophthalmology.read"
  | "ophthalmology.write"
  | "cardiology.read"
  | "cardiology.write"
  | "orthopedics.read"
  | "orthopedics.write"
  | "oncology.read"
  | "oncology.write"
  | "maternity.read"
  | "maternity.write"
  | "pediatrics.read"
  | "pediatrics.write"
  | "mental_health.read"
  | "mental_health.write"
  | "rehabilitation.read"
  | "rehabilitation.write"
  | "diagnostics.read"
  | "diagnostics.write"
  | "pharmacy_auto.read"
  | "pharmacy_auto.write"
  | "cafeteria.read"
  | "cafeteria.write"
  | "waste_cssd.read"
  | "waste_cssd.write"
  | "mortuary.read"
  | "mortuary.write"
  | "medical_tourism.read"
  | "medical_tourism.write"
  | "launch.read"
  | "launch.write"
  | "portal.read"
  | "portal.write"
  | "hr.read"
  | "hr.write"
  | "analytics.read"
  | "analytics.write"
  | "quality.read"
  | "quality.write"
  | "supply_chain.read"
  | "supply_chain.write"
  | "telemedicine.read"
  | "telemedicine.write"
  // Dashboard & analytics
  | "dashboard.read"
  | "dashboard.write"
  // Staff management
  | "staff.read"
  | "staff.write"
  // Documents
  | "document.read"
  | "document.write"
  // Schedule
  | "schedule.read"
  | "schedule.write"
  // Settings & platform
  | "settings.read"
  | "settings.write"
  | "platform.read"
  | "platform.write"
  // Compliance & audit
  | "compliance.read"
  | "compliance.write"
  // Facilities & wards
  | "facilities.read"
  | "facilities.write"
  | "corporate_health.read"
  | "corporate_health.write"
  | "insurance_tpa.read"
  | "insurance_tpa.write"
  | "patient_financing.read"
  | "patient_financing.write"
  | "ward.read"
  | "ward.write"
  // Lab & fulfillment
  | "lab.read"
  | "lab.write"
  | "fulfillment.read"
  | "fulfillment.write"
  // LiveKit & communications
  | "livekit.read"
  | "livekit.write"
  // Tasks & alerts
  | "task.read"
  | "task.write"
  | "alert.read"
  | "alert.write"
  // Engagement & AI
  | "engagement.read"
  | "engagement.write"
  | "ai.read"
  | "ai.write"
  // Referrals
  | "referrals.read"
  | "referrals.write"
  // Statistics
  | "statistics.read";

export interface AuthorizationResource {
  type:
    | "user"
    | "tenant"
    | "patient"
    | "appointment"
    | "billing"
    | "dashboard"
    | "staff"
    | "document"
    | "schedule"
    | "settings"
    | "platform"
    | "compliance"
    | "facilities"
    | "ward"
    | "lab"
    | "fulfillment"
    | "livekit"
    | "task"
    | "alert"
    | "engagement"
    | "ai"
    | "referrals"
    | "statistics"
    | "inpatient";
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
