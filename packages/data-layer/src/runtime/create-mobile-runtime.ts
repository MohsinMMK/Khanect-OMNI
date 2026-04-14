/**
 * Factory for mobile runtime adapters.
 *
 * Eliminates duplication between mobile-patient and mobile-staff by
 * accepting injected dependencies (supabase client, tenant resolver,
 * tRPC client) and returning a fully-wired `DataLayerRuntime`.
 *
 * All Phase 32 domain transport deps are optional so the factory is
 * backwards-compatible with app runtimes that wire only a subset.
 */

import type {
  ScheduleEvent,
  ScheduleFormOptions,
  ScheduleSetStatusInput,
  ScheduleWindowInput,
} from '../contracts/schedule.js'
import type { TenantSession } from '../contracts/tenant.js'
import type { TablePageInfo } from '../contracts/table.js'
import type {
  Patient,
  PatientDetail,
} from '../contracts/patients.js'
import type { TaskListInput, TaskListResponse } from '../contracts/tasks.js'
import type { WardsListInput, WardsListResponse } from '../contracts/wards.js'
import type { AlertsListInput, AlertsListResponse } from '../contracts/alerts.js'
import type { BillingSummary } from '../contracts/billing.js'
import type { ComplianceSummary } from '../contracts/compliance.js'
import type { DataLayerRuntime, ScheduleWindowResult, PatientListResult } from './types.js'

// ---------------------------------------------------------------------------
// Internal row shapes matching the mobile tRPC contract responses
// ---------------------------------------------------------------------------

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

interface MobilePatientRow {
  id: string
  first_name: string
  last_name: string
  date_of_birth?: string | null
  phone?: string | null
  blood_group?: string | null
  allergies?: string | null
  created_at: string
}

interface MobilePatientListResult {
  data: MobilePatientRow[]
  total: number
  offset: number
  limit: number
}

interface MobilePatientDetailRow {
  id: string
  tenant_id?: string
  first_name: string
  last_name: string
  date_of_birth?: string | null
  phone?: string | null
  email?: string | null
  address?: string | null
  emergency_contact_name?: string | null
  emergency_contact_phone?: string | null
  blood_group?: string | null
  allergies?: string | null
  created_at: string
  updated_at?: string
  appointments?: Array<{
    id: string
    scheduled_at: string
    status: string
    reason?: string | null
    notes?: string | null
  }>
  tasks?: Array<{
    id: string
    title: string
    status: string
    priority: string
    due_at?: string | null
  }>
  currentBed?: {
    id: string
    bed_number: string
    ward_id: string
    status: string
  } | null
}

interface MobilePatientDetailResult {
  data: MobilePatientDetailRow
}

interface MobileBillingSummaryResult {
  data: BillingSummary
}

interface MobileComplianceSummaryResult {
  data: ComplianceSummary
}

interface MobileTaskListResult {
  data: TaskListResponse['data']
  total: number
  offset: number
  limit: number
}

interface MobileWardsListResult {
  data: WardsListResponse['data']
  totalBeds: number
  occupiedBeds: number
  availableBeds: number
}

interface MobileAlertsListResult {
  data: AlertsListResponse['data']
  total: number
}

// ---------------------------------------------------------------------------
// Public interface — deps shape
// ---------------------------------------------------------------------------

export interface MobileRuntimeDeps {
  /** Supabase auth client (e.g. `supabase.auth`) */
  auth: { getUser: () => Promise<{ data: { user: { id: string; user_metadata?: Record<string, unknown> } | null } }> }
  /** Resolves the current tenant ID from stored session */
  getTenantId: () => Promise<string | null>
  /** Default role when user metadata has none */
  defaultRole: string
  /** Optional event filter (e.g. patient app only shows appointments) */
  eventFilter?: (event: ScheduleEventRow) => boolean

  // ---- always-required schedule transport ----
  /** tRPC schedule.events.list.query */
  listEvents: (params: { from: string; to: string; provider_id?: string; patient_id?: string }) => Promise<{ data: ScheduleEventRow[] }>
  /** tRPC schedule.events.setStatus.mutate */
  setEventStatus: (params: { id: string; status: string }) => Promise<SetStatusResult>

  // ---- optional Phase 32 transport deps (wire in each Expo runtime) ----
  /** tRPC mobile.patients.list.query — staff and patient apps */
  listPatients?: (params: { limit?: number; offset?: number; search?: string }) => Promise<MobilePatientListResult>
  /** tRPC mobile.patients.get.query — staff app */
  getPatientById?: (params: { id: string }) => Promise<MobilePatientDetailResult>
  /** tRPC mobile.patients.billingSummary.query — patient app (uses { id } matching the tRPC input schema) */
  getBillingSummary?: (params: { id: string }) => Promise<MobileBillingSummaryResult>
  /** tRPC mobile.compliance.summary.query — patient app */
  getComplianceSummary?: (params: { patient_id: string }) => Promise<MobileComplianceSummaryResult>
  /** tRPC mobile.tasks.list.query — staff app */
  listTasks?: (params: { status?: string; priority?: string; assigned_to?: string; limit?: number; offset?: number }) => Promise<MobileTaskListResult>
  /** tRPC mobile.wards.list.query — staff app */
  listWards?: (params: { limit?: number; offset?: number }) => Promise<MobileWardsListResult>
  /** tRPC mobile.alerts.list.query — staff app */
  listAlerts?: (params: { severity?: string; limit?: number; offset?: number }) => Promise<MobileAlertsListResult>
}

// ---------------------------------------------------------------------------
// Mapping helpers
// ---------------------------------------------------------------------------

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

function mapPatient(row: MobilePatientRow): Patient {
  return {
    id: row.id,
    first_name: row.first_name,
    last_name: row.last_name,
    date_of_birth: row.date_of_birth ?? undefined,
    phone: row.phone ?? undefined,
    created_at: row.created_at,
  }
}

function mapPatientDetail(row: MobilePatientDetailRow): PatientDetail {
  return {
    id: row.id,
    first_name: row.first_name,
    last_name: row.last_name,
    date_of_birth: row.date_of_birth ?? undefined,
    phone: row.phone ?? undefined,
    email: row.email ?? undefined,
    created_at: row.created_at,
    address: row.address ?? undefined,
    emergency_contact_name: row.emergency_contact_name ?? undefined,
    emergency_contact_phone: row.emergency_contact_phone ?? undefined,
    blood_group: row.blood_group ?? undefined,
    allergies: row.allergies ?? undefined,
    updated_at: row.updated_at,
    appointments: row.appointments?.map((a) => ({
      id: a.id,
      scheduled_at: a.scheduled_at,
      status: a.status,
      reason: a.reason ?? undefined,
      notes: a.notes ?? undefined,
    })),
    tasks: row.tasks?.map((t) => ({
      id: t.id,
      title: t.title,
      status: t.status,
      priority: t.priority,
      due_at: t.due_at ?? undefined,
    })),
    currentBed: row.currentBed ?? undefined,
  }
}

function emptyPageInfo(): TablePageInfo {
  return { limit: 0, offset: 0, total: 0, hasMore: false }
}

// ---------------------------------------------------------------------------
// Factory
// ---------------------------------------------------------------------------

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
        return { events: rows.map(mapEvent) }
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

    patients: {
      async list(input?): Promise<PatientListResult> {
        if (!deps.listPatients) {
          return { patients: [], pageInfo: emptyPageInfo() }
        }
        const result = await deps.listPatients({
          limit: (input as { limit?: number } | undefined)?.limit,
          offset: (input as { offset?: number } | undefined)?.offset,
          search: (input as { search?: string } | undefined)?.search,
        })
        return {
          patients: result.data.map(mapPatient),
          pageInfo: {
            limit: result.limit,
            offset: result.offset,
            total: result.total,
            hasMore: result.offset + result.data.length < result.total,
          },
        }
      },

      async getById(id: string): Promise<PatientDetail> {
        if (!deps.getPatientById) {
          return { id, first_name: '', last_name: '', created_at: new Date().toISOString() }
        }
        const result = await deps.getPatientById({ id })
        return mapPatientDetail(result.data)
      },

      async getRecord(id: string) {
        const patient = deps.getPatientById
          ? mapPatientDetail((await deps.getPatientById({ id })).data)
          : { id, first_name: '', last_name: '', created_at: new Date().toISOString() }
        return {
          patient,
          appointments: patient.appointments ?? [],
          documents: [],
          tasks: patient.tasks ?? [],
          vitals: [],
          labResults: [],
          diagnoses: [],
          imagingStudies: [],
          clinicalNotes: [],
          abdm: { linked: Boolean(patient.abha_id) },
          warnings: [],
        }
      },

      async listMedications(_patientId: string) {
        return { medications: [] }
      },

      async recordVital() {
        throw new Error('recordVital not supported on mobile runtime')
      },

      async addClinicalNote() {
        throw new Error('addClinicalNote not supported on mobile runtime')
      },

      async updateClinicalNote() {
        throw new Error('updateClinicalNote not supported on mobile runtime')
      },

      async addDiagnosis() {
        throw new Error('addDiagnosis not supported on mobile runtime')
      },

      async updateDiagnosis() {
        throw new Error('updateDiagnosis not supported on mobile runtime')
      },

      async prescribeMedication() {
        throw new Error('prescribeMedication not supported on mobile runtime')
      },

      async updatePatient() {
        throw new Error('updatePatient not supported on mobile runtime')
      },

      async uploadDocument() {
        throw new Error('uploadDocument not supported on mobile runtime')
      },
    },

    staff: {
      async list() {
        // No mobile.staff.list endpoint — staff app uses WatermelonDB for staff lookup
        return { staff: [], pageInfo: emptyPageInfo() }
      },
    },

    billing: {
      async list() {
        return []
      },
      async summary(patientId: string): Promise<BillingSummary> {
        if (!deps.getBillingSummary) {
          return {
            patient_id: patientId,
            display_name: '',
            current_balance: 0,
            total_invoiced: 0,
            total_paid: 0,
            invoices: [],
            payments: [],
            summary: '',
            disclaimer: '',
          }
        }
        const result = await deps.getBillingSummary({ id: patientId })
        return result.data
      },
    },

    compliance: {
      async list() {
        return []
      },
      async summary(patientId: string): Promise<ComplianceSummary> {
        if (!deps.getComplianceSummary) {
          throw new Error('compliance.summary: getComplianceSummary dep not injected. Wire it via MobileRuntimeDeps.')
        }
        const result = await deps.getComplianceSummary({ patient_id: patientId })
        return result.data
      },
    },

    tasks: {
      async list(input?: TaskListInput): Promise<TaskListResponse> {
        if (!deps.listTasks) {
          return { data: [], total: 0, offset: 0, limit: 20 }
        }
        const result = await deps.listTasks({
          status: input?.status,
          priority: input?.priority,
          assigned_to: input?.assigned_to,
          limit: input?.limit,
          offset: input?.offset,
        })
        return { data: result.data, total: result.total, offset: result.offset, limit: result.limit }
      },
    },

    wards: {
      async list(input?: WardsListInput): Promise<WardsListResponse> {
        if (!deps.listWards) {
          return { data: [], totalBeds: 0, occupiedBeds: 0, availableBeds: 0 }
        }
        const result = await deps.listWards({ limit: input?.limit, offset: input?.offset })
        return { data: result.data, totalBeds: result.totalBeds, occupiedBeds: result.occupiedBeds, availableBeds: result.availableBeds }
      },
    },

    alerts: {
      async list(input?: AlertsListInput): Promise<AlertsListResponse> {
        if (!deps.listAlerts) {
          return { data: [], total: 0 }
        }
        const result = await deps.listAlerts({
          severity: input?.severity,
          limit: input?.limit,
          offset: input?.offset,
        })
        return { data: result.data, total: result.total }
      },
    },

    documents: {
      async list() {
        return []
      },
    },

    appointments: {
      async create() {
        throw new Error('appointments.create not supported on mobile runtime')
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
