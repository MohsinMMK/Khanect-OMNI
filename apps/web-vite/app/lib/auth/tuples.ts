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

    // Billing & financial → tenant-scoped until FGA model expanded
    case "billing.read":
    case "billing.write":
    // Dashboard & analytics
    case "dashboard.read":
    case "dashboard.write":
    // Staff management
    case "staff.read":
    case "staff.write":
    // Documents
    case "document.read":
    case "document.write":
    // Schedule
    case "schedule.read":
    case "schedule.write":
    // Settings & platform
    case "settings.read":
    case "settings.write":
    case "platform.read":
    case "platform.write":
    // Compliance & audit
    case "compliance.read":
    case "compliance.write":
    // Facilities & wards
    case "facilities.read":
    case "facilities.write":
    case "ward.read":
    case "ward.write":
    // Lab & fulfillment
    case "lab.read":
    case "lab.write":
    case "fulfillment.read":
    case "fulfillment.write":
    // LiveKit & communications
    case "livekit.read":
    case "livekit.write":
    // Tasks & alerts
    case "task.read":
    case "task.write":
    case "alert.read":
    case "alert.write":
    // Engagement & AI
    case "engagement.read":
    case "engagement.write":
    case "ai.read":
    case "ai.write":
    // Statistics
    case "statistics.read":
      // All fall through to tenant membership check until FGA model
      // is expanded with dedicated types for these resources.
      return {
        user,
        relation: "member",
        object: tenant,
      };

    default:
      // Fallback to basic membership check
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
