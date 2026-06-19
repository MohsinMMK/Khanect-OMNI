/**
 * Mobile-staff runtime adapter for `@khanect/data-layer`.
 *
 * Uses the shared factory from `@khanect/data-layer` with staff-specific
 * dependencies injected (supabase auth, tRPC client).
 *
 * Phase 32-02: wired real tRPC transport for patients, tasks, wards,
 * and alerts. Billing summary and compliance summary remain stubs
 * (those are patient-facing endpoints — staff uses different workflows).
 */

import { createMobileRuntime, type DataLayerRuntime } from '@khanect/data-layer'
import { supabase } from '../supabase'
import { getTenantId } from '../auth/token'
import { mobileStaffTrpcClient } from '../trpc/client'

type AppointmentStatus = 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show'
type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled'
type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'

export function createMobileStaffRuntime(): DataLayerRuntime {
  return createMobileRuntime({
    auth: supabase.auth,
    getTenantId,
    defaultRole: 'staff',

    // Schedule — status cast to enum type as tRPC input schema requires
    listEvents: (params) => mobileStaffTrpcClient.mobile.schedule.events.list.query(params),
    setEventStatus: (params) =>
      mobileStaffTrpcClient.mobile.schedule.events.setStatus.mutate({
        id: params.id,
        status: params.status as AppointmentStatus,
      }),

    // Patients — staff views and manages patients
    listPatients: (params) => mobileStaffTrpcClient.mobile.patients.list.query(params),
    getPatientById: (params) => mobileStaffTrpcClient.mobile.patients.get.query(params),

    // Tasks — tRPC expects status/priority as arrays; MobileRuntimeDeps passes strings
    // Cast to the enum types tRPC expects
    listTasks: (params) =>
      mobileStaffTrpcClient.mobile.tasks.list.query({
        status: params.status ? [params.status as TaskStatus] : undefined,
        priority: params.priority ? [params.priority as TaskPriority] : undefined,
        limit: params.limit,
        offset: params.offset,
      }),
    updateTask: (params) =>
      mobileStaffTrpcClient.mobile.tasks.update.mutate({
        id: params.id,
        status: params.status as TaskStatus | undefined,
        priority: params.priority as TaskPriority | undefined,
        lock_version: params.lock_version,
      }),

    // Wards — tRPC schema uses empty object (no filter params)
    listWards: (_params) => mobileStaffTrpcClient.mobile.wards.list.query({}),

    // Alerts — tRPC schema only supports limit filter (no severity param).
    // Cast return value: tRPC infers severity as string, but at runtime the
    // server returns the enum values ('low'|'medium'|'high'|'urgent').
    listAlerts: async (params) => {
      const result = await mobileStaffTrpcClient.mobile.alerts.list.query({
        limit: params.limit,
      })
      return result as import('@khanect/data-layer').AlertsListResponse
    },

    // Shifts
    listShifts: (params) => mobileStaffTrpcClient.mobile.shifts.list.query(params),
    clockIn: (params) => mobileStaffTrpcClient.mobile.shifts.clockIn.mutate(params),
    clockOut: (params) => mobileStaffTrpcClient.mobile.shifts.clockOut.mutate(params),

    // Clinical workspace
    recordVital: (params) => mobileStaffTrpcClient.mobile.patients.recordVital.mutate(params),
    addClinicalNote: (params) =>
      mobileStaffTrpcClient.mobile.patients.addClinicalNote.mutate({
        ...params,
        note_type: params.note_type as 'progress' | 'assessment' | 'plan' | 'consult' | 'discharge',
      }),
    updateClinicalNote: (params) => mobileStaffTrpcClient.mobile.patients.updateClinicalNote.mutate(params),
    listDiagnoses: (params) => mobileStaffTrpcClient.mobile.patients.listDiagnoses.query(params),
    listMedications: (params) => mobileStaffTrpcClient.mobile.patients.listMedications.query(params),
    markMedicationAdministered: (params) =>
      mobileStaffTrpcClient.mobile.patients.markMedicationAdministered.mutate(params),

    // getBillingSummary, getComplianceSummary not injected:
    // staff uses different billing/compliance workflows (not patient-facing summary)
  })
}
