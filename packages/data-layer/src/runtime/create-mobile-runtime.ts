/**
 * Factory for mobile runtime adapters.
 *
 * Eliminates duplication between mobile-patient and mobile-staff by
 * accepting injected dependencies (supabase client, tenant resolver,
 * tRPC client) and returning a fully-wired `DataLayerRuntime`.
 */

import type {
  ScheduleEvent,
  ScheduleFormOptions,
  ScheduleSetStatusInput,
  ScheduleWindowInput,
} from '../contracts/schedule.js'
import type { TenantSession } from '../contracts/tenant.js'
import type { TablePageInfo } from '../contracts/table.js'
import type { DataLayerRuntime, ScheduleWindowResult } from './types.js'

interface ScheduleEventRow {
  id: string
  kind?: string
  provider_id?: string | null
  patient_id?: string | null
  starts_at: string
  status?: string | null
  title?: string | null
  notes?: string | null
}

interface SetStatusResult {
  data: { id?: string; scheduled_at?: string }
}

export interface MobileRuntimeDeps {
  /** Supabase auth client (e.g. `supabase.auth`) */
  auth: { getUser: () => Promise<{ data: { user: { id: string; user_metadata?: Record<string, unknown> } | null } }> }
  /** Resolves the current tenant ID from stored session */
  getTenantId: () => Promise<string | null>
  /** Default role when user metadata has none */
  defaultRole: string
  /** Optional event filter (e.g. patient app only shows appointments) */
  eventFilter?: (event: ScheduleEventRow) => boolean
  /** tRPC schedule.events.list.query */
  listEvents: (params: { from: string; to: string; provider_id?: string; patient_id?: string }) => Promise<{ data: ScheduleEventRow[] }>
  /** tRPC schedule.events.setStatus.mutate */
  setEventStatus: (params: { id: string; status: string }) => Promise<SetStatusResult>
}

function mapEvent(e: ScheduleEventRow): ScheduleEvent {
  return {
    id: e.id,
    providerId: e.provider_id ?? '',
    patientId: e.patient_id ?? undefined,
    scheduledAt: e.starts_at,
    durationMinutes: 30,
    status: (e.status as ScheduleEvent['status']) ?? 'scheduled',
    reason: e.title || undefined,
    notes: e.notes ?? undefined,
  }
}

function emptyPageInfo(): TablePageInfo {
  return { limit: 0, offset: 0, total: 0, hasMore: false }
}

export function createMobileRuntime(deps: MobileRuntimeDeps): DataLayerRuntime {
  return {
    tenant: {
      async getSession(): Promise<TenantSession | null> {
        try {
          const { data: { user } } = await deps.auth.getUser()
          if (!user) return null

          const tenantId = await deps.getTenantId()
          if (!tenantId) return null

          const role = (user.user_metadata?.role as string | undefined) ?? deps.defaultRole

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
    ai: {
      async query() {
        throw new Error('AI query not implemented on mobile in this phase')
      },
      async stream() {
        throw new Error('AI stream not implemented on mobile in this phase')
      },
    },
    schedule: {
      async listWindow(input: ScheduleWindowInput): Promise<ScheduleWindowResult> {
        const result = await deps.listEvents({
          from: input.from,
          to: input.to,
          provider_id: input.providerId,
          patient_id: input.patientId,
        })

        const rows = deps.eventFilter ? result.data.filter(deps.eventFilter) : result.data
        const events = rows.map(mapEvent)
        return { events }
      },

      async listFormOptions(_tenantId: string): Promise<ScheduleFormOptions> {
        return { patients: [], providers: [] }
      },

      async setStatus(input: ScheduleSetStatusInput): Promise<ScheduleEvent> {
        const result = await deps.setEventStatus({ id: input.id, status: input.status })
        return {
          id: result.data.id ?? input.id,
          providerId: '',
          scheduledAt: result.data.scheduled_at ?? new Date().toISOString(),
          durationMinutes: 30,
          status: input.status,
        }
      },
    },
    // Stub implementations for other domains - mobile doesn't use these yet
    patients: {
      async list() {
        return { patients: [], pageInfo: emptyPageInfo() }
      },
      async getById(id: string) {
        return {
          id,
          first_name: '',
          last_name: '',
          created_at: new Date().toISOString(),
        }
      },
    },
    staff: {
      async list() {
        return { staff: [], pageInfo: emptyPageInfo() }
      },
    },
    billing: {
      async list() {
        return []
      },
      async summary(_patientId: string) {
        // Stub — wired in Plan 32-02
        return {
          patient_id: _patientId,
          display_name: '',
          current_balance: 0,
          total_invoiced: 0,
          total_paid: 0,
          invoices: [],
          payments: [],
          summary: '',
          disclaimer: '',
        }
      },
    },
    compliance: {
      async list() {
        return []
      },
      async summary(_patientId: string) {
        // Stub — wired in Plan 32-02
        throw new Error('compliance.summary not yet wired on mobile. Implement in Plan 32-02.')
      },
    },
    tasks: {
      async list() {
        return { data: [], total: 0, offset: 0, limit: 20 }
      },
    },
    wards: {
      async list() {
        return { data: [], totalBeds: 0, occupiedBeds: 0, availableBeds: 0 }
      },
    },
    alerts: {
      async list() {
        return { data: [], total: 0 }
      },
    },
    documents: {
      async list() {
        return []
      },
    },
    statistics: {
      async getOverview() {
        return {
          patientCount: 0,
          appointmentsTodayCount: 0,
          staffCount: 0,
        }
      },
    },
    fulfillment: {
      async getBoard() {
        return {
          stats: { queue_count: 0, alert_count: 0, completed_today: 0 },
          recent_queue: [],
          recent_alerts: [],
        }
      },
      async listQueue() {
        return { items: [], pageInfo: emptyPageInfo() }
      },
      async listInventory() {
        return { items: [], pageInfo: emptyPageInfo() }
      },
      async listAlerts() {
        return { items: [], pageInfo: emptyPageInfo() }
      },
    },
    facilities: {
      async listJobs() {
        return { jobs: [], pageInfo: emptyPageInfo() }
      },
      async listAlerts() {
        return { alerts: [], pageInfo: emptyPageInfo() }
      },
      async listHistory() {
        return { items: [], pageInfo: emptyPageInfo() }
      },
    },
  }
}
