/**
 * Mobile-patient runtime adapter for `@khanect/data-layer`.
 *
 * Uses the shared factory from `@khanect/data-layer` with patient-specific
 * dependencies injected (supabase auth, tRPC client, appointment filter).
 */

import { createMobileRuntime, type DataLayerRuntime } from '@khanect/data-layer'
import { supabase } from '../supabase'
import { getTenantId } from '../auth/token'
import { mobilePatientTrpcClient } from '../trpc/client'

export function createMobilePatientRuntime(): DataLayerRuntime {
  return createMobileRuntime({
    auth: supabase.auth,
    getTenantId,
    defaultRole: 'patient',
    eventFilter: (e) => e.kind === 'appointment',
    listEvents: (params) => mobilePatientTrpcClient.mobile.schedule.events.list.query(params),
    setEventStatus: (params) => mobilePatientTrpcClient.mobile.schedule.events.setStatus.mutate(params),
  })
}
