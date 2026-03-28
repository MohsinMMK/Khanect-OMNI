/**
 * Mobile-patient runtime adapter for `@khanect/data-layer`.
 *
 * Uses the shared factory from `@khanect/data-layer` with patient-specific
 * dependencies injected (supabase auth, tRPC client, appointment filter).
 *
 * Phase 32-02: wired real tRPC transport for billing summary and
 * compliance summary. Patients list also wired for cross-domain lookups.
 * Staff, tasks, wards, and alerts remain explicit stubs (not used by patient app).
 */

import { createMobileRuntime, type DataLayerRuntime } from '@khanect/data-layer'
import { supabase } from '../supabase'
import { getTenantId } from '../auth/token'
import { mobilePatientTrpcClient } from '../trpc/client'

type AppointmentStatus = 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show'

export function createMobilePatientRuntime(): DataLayerRuntime {
  return createMobileRuntime({
    auth: supabase.auth,
    getTenantId,
    defaultRole: 'patient',

    // Schedule (original wiring) — status cast to enum type as tRPC input schema requires
    eventFilter: (e) => e.kind === 'appointment',
    listEvents: (params) => mobilePatientTrpcClient.mobile.schedule.events.list.query(params),
    setEventStatus: (params) =>
      mobilePatientTrpcClient.mobile.schedule.events.setStatus.mutate({
        id: params.id,
        status: params.status as AppointmentStatus,
      }),

    // Patients — wired so patient can see their own profile when needed
    listPatients: (params) => mobilePatientTrpcClient.mobile.patients.list.query(params),

    // Billing summary — patient-facing billing view (tRPC input uses { id })
    getBillingSummary: (params) => mobilePatientTrpcClient.mobile.patients.billingSummary.query(params),

    // Compliance summary — patient-facing consent/DPDP/ABDM view
    getComplianceSummary: (params) => mobilePatientTrpcClient.mobile.compliance.summary.query(params),

    // getPatientById, listTasks, listWards, listAlerts not injected:
    // patient app does not use these endpoints (staff-facing domains)
  })
}
