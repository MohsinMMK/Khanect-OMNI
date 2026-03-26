/**
 * Mobile-staff runtime adapter for `@khanect/data-layer`.
 *
 * Uses the shared factory from `@khanect/data-layer` with staff-specific
 * dependencies injected (supabase auth, tRPC client).
 */

import { createMobileRuntime, type DataLayerRuntime } from '@khanect/data-layer'
import { supabase } from '../supabase'
import { getTenantId } from '../auth/token'
import { mobileStaffTrpcClient } from '../trpc/client'

export function createMobileStaffRuntime(): DataLayerRuntime {
  return createMobileRuntime({
    auth: supabase.auth,
    getTenantId,
    defaultRole: 'staff',
    listEvents: (params) => mobileStaffTrpcClient.mobile.schedule.events.list.query(params),
    setEventStatus: (params) => mobileStaffTrpcClient.mobile.schedule.events.setStatus.mutate(params),
  })
}
