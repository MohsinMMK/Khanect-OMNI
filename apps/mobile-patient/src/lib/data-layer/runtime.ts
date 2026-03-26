/**
 * Mobile-patient runtime adapter for `@khanect/data-layer`.
 *
 * Implements `DataLayerRuntime` by delegating to the existing
 * `@khanect/api-client` tRPC proxy client. This keeps the shared hooks
 * in `@khanect/data-layer` surface-agnostic; only this file knows about
 * Expo auth and the mobile tRPC contract.
 */

import type { DataLayerRuntime, ScheduleWindowResult } from '@khanect/data-layer'
import type {
  TenantSession,
  ScheduleFormOptions,
  ScheduleEvent,
  ScheduleWindowInput,
  ScheduleSetStatusInput,
} from '@khanect/data-layer'
import { supabase } from '../supabase'
import { getTenantId } from '../auth/token'
import { mobilePatientTrpcClient } from '../trpc/client'

/**
 * Creates a `DataLayerRuntime` adapter for the mobile-patient surface.
 *
 * Transport is handled by the existing tRPC proxy client from
 * `@khanect/api-client`; this adapter only translates between the shared
 * data-layer contract and the mobile tRPC schema.
 *
 * @example
 * ```tsx
 * const runtime = createMobilePatientRuntime()
 * const { data } = useScheduleWindowQuery(runtime, { from, to })
 * ```
 */
export function createMobilePatientRuntime(): DataLayerRuntime {
  return {
    tenant: {
      async getSession(): Promise<TenantSession | null> {
        try {
          const {
            data: { user },
          } = await supabase.auth.getUser()

          if (!user) return null

          const tenantId = await getTenantId()
          if (!tenantId) return null

          const role = (user.user_metadata?.role as string | undefined) ?? 'patient'

          return {
            tenantId,
            userId: user.id,
            tenant: {
              id: tenantId,
              name: (user.user_metadata?.tenant_name as string | undefined) ?? 'Hospital',
              slug: (user.user_metadata?.tenant_slug as string | undefined) ?? tenantId,
            },
            profile: {
              id: user.id,
              fullName: user.user_metadata?.full_name as string | undefined,
              role,
              isSuperAdmin: false,
            },
          }
        } catch {
          return null
        }
      },
    },
    schedule: {
      async listWindow(input: ScheduleWindowInput): Promise<ScheduleWindowResult> {
        const result = await mobilePatientTrpcClient.mobile.schedule.events.list.query({
          from: input.from,
          to: input.to,
          provider_id: input.providerId,
          patient_id: input.patientId,
        })

        const events: ScheduleEvent[] = result.data
          .filter((e) => e.kind === 'appointment')
          .map((e) => ({
            id: e.id,
            providerId: e.provider_id ?? '',
            patientId: e.patient_id ?? undefined,
            scheduledAt: e.starts_at,
            durationMinutes: 30,
            status: (e.status as ScheduleEvent['status']) ?? 'scheduled',
            reason: e.title || undefined,
            notes: e.notes ?? undefined,
          }))

        return { events }
      },

      async listFormOptions(_tenantId: string): Promise<ScheduleFormOptions> {
        // Mobile patient app does not expose form options for schedule creation
        // in the initial migration slice — return empty stubs.
        return { patients: [], providers: [] }
      },

      async setStatus(input: ScheduleSetStatusInput): Promise<ScheduleEvent> {
        const result = await mobilePatientTrpcClient.mobile.schedule.events.setStatus.mutate({
          id: input.id,
          status: input.status,
        })
        return {
          id: result.data.id ?? input.id,
          providerId: '',
          scheduledAt: (result.data as { scheduled_at?: string }).scheduled_at ?? new Date().toISOString(),
          durationMinutes: 30,
          status: input.status,
        }
      },
    },
  }
}
