/**
 * OpenFGA tuple key builders.
 *
 * Maps domain actions to OpenFGA tuple keys per authorization-model.fga
 */

import type { AuthorizationAction, AuthorizationInput } from "./types";

export interface TupleKey {
  user: string;
  relation: string;
  object: string;
}

function toUserObject(userId: string): string {
  return `user:${userId}`;
}

function toTenantObject(tenantId: string): string {
  return `tenant:${tenantId}`;
}

function toPatientObject(patientId: string): string {
  return `patient:${patientId}`;
}

function toAppointmentObject(appointmentId: string): string {
  return `appointment:${appointmentId}`;
}

function requireResourceId(value: string | undefined, resource: "patient" | "appointment"): string {
  const normalized = value?.trim();
  if (!normalized) {
    throw new Error(`${resource}_id_required`);
  }
  return normalized;
}

/**
 * Build the primary tuple key for an authorization check.
 */
export function buildCheckTuple(action: AuthorizationAction, input: AuthorizationInput): TupleKey {
  const user = toUserObject(input.userId);
  const tenant = toTenantObject(input.tenantId);

  switch (action) {
    case "patient.read":
      return {
        user,
        relation: input.resource.id ? "can_read" : "can_read_patient",
        object: input.resource.id
          ? toPatientObject(requireResourceId(input.resource.id, "patient"))
          : tenant,
      };

    case "patient.register":
      return {
        user,
        relation: "can_register_patient",
        object: tenant,
      };

    case "patient.edit_profile":
      return {
        user,
        relation: "can_update_profile",
        object: toPatientObject(requireResourceId(input.resource.id, "patient")),
      };

    case "patient.edit_clinical":
      return {
        user,
        relation: "can_edit_clinical",
        object: toPatientObject(requireResourceId(input.resource.id, "patient")),
      };

    case "appointment.book":
      return input.resource.id && input.isPatientSelf
        ? {
            user,
            relation: "can_book_appointment",
            object: toPatientObject(requireResourceId(input.resource.id, "patient")),
          }
        : {
            user,
            relation: "can_book_appointment",
            object: tenant,
          };

    case "appointment.update":
      return {
        user,
        relation: "can_update",
        object: toAppointmentObject(requireResourceId(input.appointmentId, "appointment")),
      };

    case "report.upload":
      return {
        user,
        relation: "can_upload_report",
        object: tenant,
      };

    case "scan.lookup":
      return {
        user,
        relation: "can_scan_patient",
        object: tenant,
      };

    // Billing & financial
    case "billing.read":
      return { user, relation: "can_read", object: `billing:${input.tenantId}` };
    case "billing.write":
      return { user, relation: "can_write", object: `billing:${input.tenantId}` };

    // Dashboard & analytics
    case "dashboard.read":
      return { user, relation: "can_read", object: `dashboard:${input.tenantId}` };
    case "dashboard.write":
      return { user, relation: "can_write", object: `dashboard:${input.tenantId}` };
    case "analytics.read":
      return { user, relation: "can_read", object: `analytics:${input.tenantId}` };
    case "analytics.write":
      return { user, relation: "can_write", object: `analytics:${input.tenantId}` };
    case "quality.read":
      return { user, relation: "can_read", object: `quality:${input.tenantId}` };
    case "quality.write":
      return { user, relation: "can_write", object: `quality:${input.tenantId}` };

    // Staff management
    case "staff.read":
      return { user, relation: "can_read", object: `staff:${input.tenantId}` };
    case "staff.write":
      return { user, relation: "can_write", object: `staff:${input.tenantId}` };

    // Documents
    case "document.read":
      return { user, relation: "can_read", object: `document:${input.tenantId}` };
    case "document.write":
      return { user, relation: "can_write", object: `document:${input.tenantId}` };

    // Schedule
    case "schedule.read":
      return { user, relation: "can_read", object: `schedule:${input.tenantId}` };
    case "schedule.write":
      return { user, relation: "can_write", object: `schedule:${input.tenantId}` };

    // Settings & platform
    case "settings.read":
      return { user, relation: "can_read", object: `settings:${input.tenantId}` };
    case "settings.write":
      return { user, relation: "can_write", object: `settings:${input.tenantId}` };
    case "platform.read":
      return { user, relation: "can_read", object: `platform:${input.tenantId}` };
    case "platform.write":
      return { user, relation: "can_write", object: `platform:${input.tenantId}` };

    // Compliance & audit
    case "compliance.read":
      return { user, relation: "can_read", object: `compliance:${input.tenantId}` };
    case "compliance.write":
      return { user, relation: "can_write", object: `compliance:${input.tenantId}` };

    // Facilities & wards
    case "facilities.read":
      return { user, relation: "can_read", object: `facilities:${input.tenantId}` };
    case "facilities.write":
      return { user, relation: "can_write", object: `facilities:${input.tenantId}` };
    case "ward.read":
      return { user, relation: "can_read", object: `ward:${input.tenantId}` };
    case "ward.write":
      return { user, relation: "can_write", object: `ward:${input.tenantId}` };

    // Lab & fulfillment
    case "lab.read":
      return { user, relation: "can_read", object: `lab:${input.tenantId}` };
    case "lab.write":
      return { user, relation: "can_write", object: `lab:${input.tenantId}` };
    case "fulfillment.read":
      return { user, relation: "can_read", object: `fulfillment:${input.tenantId}` };
    case "fulfillment.write":
      return { user, relation: "can_write", object: `fulfillment:${input.tenantId}` };

    // LiveKit & communications
    case "livekit.read":
      return { user, relation: "can_read", object: `livekit:${input.tenantId}` };
    case "livekit.write":
      return { user, relation: "can_write", object: `livekit:${input.tenantId}` };

    // Tasks & alerts
    case "task.read":
      return { user, relation: "can_read", object: `task:${input.tenantId}` };
    case "task.write":
      return { user, relation: "can_write", object: `task:${input.tenantId}` };
    case "alert.read":
      return { user, relation: "can_read", object: `alert:${input.tenantId}` };
    case "alert.write":
      return { user, relation: "can_write", object: `alert:${input.tenantId}` };

    // Engagement & AI
    case "engagement.read":
      return { user, relation: "can_read", object: `engagement:${input.tenantId}` };
    case "engagement.write":
      return { user, relation: "can_write", object: `engagement:${input.tenantId}` };
    case "ai.read":
      return { user, relation: "can_read", object: `ai:${input.tenantId}` };
    case "ai.write":
      return { user, relation: "can_write", object: `ai:${input.tenantId}` };

    // Referrals
    case "referrals.read":
      return { user, relation: "can_read", object: `referrals:${input.tenantId}` };
    case "referrals.write":
      return { user, relation: "can_write", object: `referrals:${input.tenantId}` };

    // Supply chain
    case "supply_chain.read":
      return { user, relation: "can_read", object: `supply_chain:${input.tenantId}` };
    case "supply_chain.write":
      return { user, relation: "can_write", object: `supply_chain:${input.tenantId}` };

    // Telemedicine
    case "telemedicine.read":
      return { user, relation: "can_read", object: `telemedicine:${input.tenantId}` };
    case "telemedicine.write":
      return { user, relation: "can_write", object: `telemedicine:${input.tenantId}` };

    // Home Care
    case "home_care.read":
      return { user, relation: "can_read", object: `home_care:${input.tenantId}` };
    case "home_care.write":
      return { user, relation: "can_write", object: `home_care:${input.tenantId}` };

    // Emergency
    case "emergency.read":
      return { user, relation: "can_read", object: `emergency:${input.tenantId}` };
    case "emergency.write":
      return { user, relation: "can_write", object: `emergency:${input.tenantId}` };

    // Ambulance
    case "ambulance.read":
      return { user, relation: "can_read", object: `ambulance:${input.tenantId}` };
    case "ambulance.write":
      return { user, relation: "can_write", object: `ambulance:${input.tenantId}` };

    // Research
    case "research.read":
      return { user, relation: "can_read", object: `research:${input.tenantId}` };
    case "research.write":
      return { user, relation: "can_write", object: `research:${input.tenantId}` };

    // EMR
    case "emr.read":
      return { user, relation: "can_read", object: `emr:${input.tenantId}` };
    case "emr.write":
      return { user, relation: "can_write", object: `emr:${input.tenantId}` };

    // Feedback
    case "feedback.read":
      return { user, relation: "can_read", object: `feedback:${input.tenantId}` };
    case "feedback.write":
      return { user, relation: "can_write", object: `feedback:${input.tenantId}` };

    // Marketing
    case "marketing.read":
      return { user, relation: "can_read", object: `marketing:${input.tenantId}` };
    case "marketing.write":
      return { user, relation: "can_write", object: `marketing:${input.tenantId}` };

    // Scale
    case "scale.read":
      return { user, relation: "can_read", object: `scale:${input.tenantId}` };
    case "scale.write":
      return { user, relation: "can_write", object: `scale:${input.tenantId}` };

    // Dental
    case "dental.read":
      return { user, relation: "can_read", object: `dental:${input.tenantId}` };
    case "dental.write":
      return { user, relation: "can_write", object: `dental:${input.tenantId}` };

    // Ophthalmology
    case "ophthalmology.read":
      return { user, relation: "can_read", object: `ophthalmology:${input.tenantId}` };
    case "ophthalmology.write":
      return { user, relation: "can_write", object: `ophthalmology:${input.tenantId}` };

    // Cardiology
    case "cardiology.read":
      return { user, relation: "can_read", object: `cardiology:${input.tenantId}` };
    case "cardiology.write":
      return { user, relation: "can_write", object: `cardiology:${input.tenantId}` };

    // Orthopedics
    case "orthopedics.read":
      return { user, relation: "can_read", object: `orthopedics:${input.tenantId}` };
    case "orthopedics.write":
      return { user, relation: "can_write", object: `orthopedics:${input.tenantId}` };

    // Oncology
    case "oncology.read":
      return { user, relation: "can_read", object: `oncology:${input.tenantId}` };
    case "oncology.write":
      return { user, relation: "can_write", object: `oncology:${input.tenantId}` };

    // Maternity
    case "maternity.read":
      return { user, relation: "can_read", object: `maternity:${input.tenantId}` };
    case "maternity.write":
      return { user, relation: "can_write", object: `maternity:${input.tenantId}` };

    // Pediatrics
    case "pediatrics.read":
      return { user, relation: "can_read", object: `pediatrics:${input.tenantId}` };
    case "pediatrics.write":
      return { user, relation: "can_write", object: `pediatrics:${input.tenantId}` };

    // Mental Health
    case "mental_health.read":
      return { user, relation: "can_read", object: `mental_health:${input.tenantId}` };
    case "mental_health.write":
      return { user, relation: "can_write", object: `mental_health:${input.tenantId}` };

    // Rehabilitation
    case "rehabilitation.read":
      return { user, relation: "can_read", object: `rehabilitation:${input.tenantId}` };
    case "rehabilitation.write":
      return { user, relation: "can_write", object: `rehabilitation:${input.tenantId}` };

    // Diagnostics
    case "diagnostics.read":
      return { user, relation: "can_read", object: `diagnostics:${input.tenantId}` };
    case "diagnostics.write":
      return { user, relation: "can_write", object: `diagnostics:${input.tenantId}` };

    // Pharmacy Automation
    case "pharmacy_auto.read":
      return { user, relation: "can_read", object: `pharmacy_auto:${input.tenantId}` };
    case "pharmacy_auto.write":
      return { user, relation: "can_write", object: `pharmacy_auto:${input.tenantId}` };

    // Cafeteria
    case "cafeteria.read":
      return { user, relation: "can_read", object: `cafeteria:${input.tenantId}` };
    case "cafeteria.write":
      return { user, relation: "can_write", object: `cafeteria:${input.tenantId}` };

    // Waste & CSSD
    case "waste_cssd.read":
      return { user, relation: "can_read", object: `waste_cssd:${input.tenantId}` };
    case "waste_cssd.write":
      return { user, relation: "can_write", object: `waste_cssd:${input.tenantId}` };

    // Mortuary
    case "mortuary.read":
      return { user, relation: "can_read", object: `mortuary:${input.tenantId}` };
    case "mortuary.write":
      return { user, relation: "can_write", object: `mortuary:${input.tenantId}` };

    // Medical Tourism
    case "medical_tourism.read":
      return { user, relation: "can_read", object: `medical_tourism:${input.tenantId}` };
    case "medical_tourism.write":
      return { user, relation: "can_write", object: `medical_tourism:${input.tenantId}` };

    // Corporate Health
    case "corporate_health.read":
      return { user, relation: "can_read", object: `corporate_health:${input.tenantId}` };
    case "corporate_health.write":
      return { user, relation: "can_write", object: `corporate_health:${input.tenantId}` };

    // Insurance TPA
    case "insurance_tpa.read":
      return { user, relation: "can_read", object: `insurance_tpa:${input.tenantId}` };
    case "insurance_tpa.write":
      return { user, relation: "can_write", object: `insurance_tpa:${input.tenantId}` };

    // Patient Financing
    case "patient_financing.read":
      return { user, relation: "can_read", object: `patient_financing:${input.tenantId}` };
    case "patient_financing.write":
      return { user, relation: "can_write", object: `patient_financing:${input.tenantId}` };

    // Statistics
    case "statistics.read":
      return { user, relation: "can_read", object: `statistics:${input.tenantId}` };

    // Inpatient
    case "inpatient.admit":
    case "inpatient.discharge":
    case "inpatient.bed.update":
      return { user, relation: "can_write", object: `inpatient:${input.tenantId}` };

    default:
      // Fallback to basic membership check — should not reach here if all
      // actions are explicitly mapped above.
      return {
        user,
        relation: "member",
        object: tenant,
      };
  }
}

/**
 * Build contextual tuples for the authorization check.
 *
 * Contextual tuples are temporary assertions used only for this check,
 * not persisted to the OpenFGA store.
 */
export function buildContextualTuples(input: AuthorizationInput): TupleKey[] {
  const userObject = toUserObject(input.userId);
  const tuples: TupleKey[] = [];

  // Patient self-access contextual tuple
  if (input.resource.type === "patient" && input.resource.id && input.isPatientSelf) {
    tuples.push({
      user: userObject,
      relation: "self_user",
      object: toPatientObject(input.resource.id),
    });
  }

  return tuples;
}
