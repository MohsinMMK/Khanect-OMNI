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
  PatientDiagnosis,
  PatientMedicationsListResult,
  CreatePatientVitalInput,
  CreatePatientClinicalNoteInput,
  UpdatePatientClinicalNoteInput,
  MarkMedicationAdministeredInput,
  PatientMedication,
} from '../contracts/patients.js'
import type { Task, TaskListInput, TaskListResponse, UpdateTaskInput } from '../contracts/tasks.js'
import type { Shift, ShiftListResponse } from '../contracts/shift.js'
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
  /** tRPC mobile.tasks.update.mutate — staff app */
  updateTask?: (params: {
    id: string
    status?: string
    priority?: string
    lock_version?: number
  }) => Promise<{ data: Task }>
  /** tRPC mobile.wards.list.query — staff app */
  listWards?: (params: { limit?: number; offset?: number }) => Promise<MobileWardsListResult>
  /** tRPC mobile.alerts.list.query — staff app */
  listAlerts?: (params: { severity?: string; limit?: number; offset?: number }) => Promise<MobileAlertsListResult>
  /** tRPC mobile.shifts.list.query — staff app */
  listShifts?: (params: { from?: string; to?: string }) => Promise<{ data: Array<{ id: string; tenant_id: string; staff_id: string; department_id?: string | null; shift_type: string; starts_at: string; ends_at: string; status: string; created_by?: string | null; created_at: string; updated_at: string }> }>
  /** tRPC mobile.shifts.clockIn.mutate — staff app */
  clockIn?: (params: { id: string }) => Promise<{ data: { id: string; tenant_id: string; staff_id: string; department_id?: string | null; shift_type: string; starts_at: string; ends_at: string; status: string; created_by?: string | null; created_at: string; updated_at: string } }>
  /** tRPC mobile.shifts.clockOut.mutate — staff app */
  clockOut?: (params: { id: string }) => Promise<{ data: { id: string; tenant_id: string; staff_id: string; department_id?: string | null; shift_type: string; starts_at: string; ends_at: string; status: string; created_by?: string | null; created_at: string; updated_at: string } }>
  /** tRPC mobile.patients.recordVital.mutate — staff app */
  recordVital?: (params: {
    patient_id: string
    temperature_c?: number
    systolic_bp?: number
    diastolic_bp?: number
    pulse_bpm?: number
    respiratory_rate_bpm?: number
    oxygen_saturation_pct?: number
    notes?: string
    cvp?: number
    etco2?: number
    fio2?: number
    peep?: number
    gcs_total?: number
    gcs_eye?: number
    gcs_verbal?: number
    gcs_motor?: number
    admission_id?: string
    bed_id?: string
    source?: string
  }) => Promise<{
    data: {
      id: string
      recorded_at: string
      temperature_c?: number | null
      systolic_bp?: number | null
      diastolic_bp?: number | null
      pulse_bpm?: number | null
      respiratory_rate_bpm?: number | null
      oxygen_saturation_pct?: number | null
      notes?: string | null
    }
  }>
  /** tRPC mobile.patients.addClinicalNote.mutate — staff app */
  addClinicalNote?: (params: { patient_id: string; note_type: string; title: string; body: string }) => Promise<{ data: { id: string; recorded_at: string; note_type: string; title: string; body: string; author_id?: string | null; author_name?: string | null } }>
  /** tRPC mobile.patients.updateClinicalNote.mutate — staff app */
  updateClinicalNote?: (params: { id: string; patient_id: string; title: string; body: string }) => Promise<{ data: { id: string; recorded_at: string; note_type: string; title: string; body: string; author_id?: string | null; author_name?: string | null } }>
  /** tRPC mobile.patients.listDiagnoses.query — staff app */
  listDiagnoses?: (params: { patient_id: string }) => Promise<{ data: Array<{ id: string; recorded_at: string; code?: string | null; system?: string | null; label: string; status: string; notes?: string | null }> }>
  /** tRPC mobile.patients.listMedications.query — staff app */
  listMedications?: (params: { patient_id: string }) => Promise<{ data: Array<{ id: string; prescribed_at: string; name: string; generic_name?: string | null; dosage?: string | null; frequency?: string | null; route?: string | null; duration_days?: number | null; status: string; instructions?: string | null; prescriber_name?: string | null }>; warning?: string }>
  /** tRPC mobile.patients.markMedicationAdministered.mutate — staff app */
  markMedicationAdministered?: (params: { id: string; patient_id: string }) => Promise<{
    data: {
      id: string
      prescribed_at: string
      name: string
      generic_name?: string | null
      dosage?: string | null
      frequency?: string | null
      route?: string | null
      duration_days?: number | null
      status: string
      instructions?: string | null
      prescriber_name?: string | null
    }
  }>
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

function mapMedication(row: {
  id: string
  prescribed_at: string
  name: string
  generic_name?: string | null
  dosage?: string | null
  frequency?: string | null
  route?: string | null
  duration_days?: number | null
  status: string
  instructions?: string | null
  prescriber_name?: string | null
}): PatientMedication {
  return {
    id: row.id,
    prescribedAt: row.prescribed_at,
    name: row.name,
    genericName: row.generic_name ?? null,
    dosage: row.dosage ?? null,
    frequency: row.frequency ?? null,
    route: row.route ?? null,
    durationDays: row.duration_days ?? null,
    status: row.status,
    instructions: row.instructions ?? null,
    prescriberName: row.prescriber_name ?? null,
  }
}

function unsupportedMobileRuntimeMethod(method: string): never {
  throw new Error(`${method} not supported on mobile runtime`)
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

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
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

        let diagnoses: PatientDiagnosis[] = []
        if (deps.listDiagnoses) {
          const dxResult = await deps.listDiagnoses({ patient_id: id })
          diagnoses = dxResult.data.map((d) => ({
            id: d.id,
            recordedAt: d.recorded_at,
            code: d.code ?? null,
            system: d.system ?? null,
            label: d.label,
            status: d.status,
            notes: d.notes ?? null,
          }))
        }

        let medications: PatientMedicationsListResult = { medications: [] }
        if (deps.listMedications) {
          const medResult = await deps.listMedications({ patient_id: id })
          medications = {
            medications: medResult.data.map((m) => ({
              id: m.id,
              prescribedAt: m.prescribed_at,
              name: m.name,
              genericName: m.generic_name ?? null,
              dosage: m.dosage ?? null,
              frequency: m.frequency ?? null,
              route: m.route ?? null,
              durationDays: m.duration_days ?? null,
              status: m.status,
              instructions: m.instructions ?? null,
              prescriberName: m.prescriber_name ?? null,
            })),
            warning: medResult.warning,
          }
        }

        return {
          patient,
          appointments: patient.appointments ?? [],
          documents: [],
          tasks: patient.tasks ?? [],
          vitals: [],
          labResults: [],
          diagnoses,
          imagingStudies: [],
          clinicalNotes: [],
          abdm: { linked: Boolean(patient.abha_id) },
          warnings: [],
          ...medications,
        }
      },

      async listMedications(patientId: string) {
        if (!deps.listMedications) {
          return { medications: [] }
        }
        const result = await deps.listMedications({ patient_id: patientId })
        return {
          medications: result.data.map((m) => ({
            id: m.id,
            prescribedAt: m.prescribed_at,
            name: m.name,
            genericName: m.generic_name ?? null,
            dosage: m.dosage ?? null,
            frequency: m.frequency ?? null,
            route: m.route ?? null,
            durationDays: m.duration_days ?? null,
            status: m.status,
            instructions: m.instructions ?? null,
            prescriberName: m.prescriber_name ?? null,
          })),
          warning: result.warning,
        }
      },

      async recordVital(input: CreatePatientVitalInput) {
        if (!deps.recordVital) {
          throw new Error('recordVital not supported on mobile runtime')
        }
        const result = await deps.recordVital({
          patient_id: input.patientId,
          temperature_c: input.temperatureC,
          systolic_bp: input.systolicBp,
          diastolic_bp: input.diastolicBp,
          pulse_bpm: input.pulseBpm,
          respiratory_rate_bpm: input.respiratoryRateBpm,
          oxygen_saturation_pct: input.oxygenSaturationPct,
          notes: input.notes,
          cvp: input.cvp,
          etco2: input.etco2,
          fio2: input.fio2,
          peep: input.peep,
          gcs_total: input.gcsTotal,
          gcs_eye: input.gcsEye,
          gcs_verbal: input.gcsVerbal,
          gcs_motor: input.gcsMotor,
          admission_id: input.admissionId,
          bed_id: input.bedId,
          source: input.source,
        })
        return {
          id: result.data.id,
          recordedAt: result.data.recorded_at,
          temperatureC: result.data.temperature_c ?? null,
          pulseBpm: result.data.pulse_bpm ?? null,
          systolicBp: result.data.systolic_bp ?? null,
          diastolicBp: result.data.diastolic_bp ?? null,
          oxygenSaturationPct: result.data.oxygen_saturation_pct ?? null,
          respiratoryRateBpm: result.data.respiratory_rate_bpm ?? null,
          notes: result.data.notes ?? null,
        }
      },

      async addClinicalNote(input: CreatePatientClinicalNoteInput) {
        if (!deps.addClinicalNote) {
          throw new Error('addClinicalNote not supported on mobile runtime')
        }
        const result = await deps.addClinicalNote({
          patient_id: input.patientId,
          note_type: input.noteType,
          title: input.title,
          body: input.body,
        })
        return {
          id: result.data.id,
          recordedAt: result.data.recorded_at,
          authorName: result.data.author_name ?? null,
          authorId: result.data.author_id ?? null,
          noteType: result.data.note_type,
          title: result.data.title,
          body: result.data.body,
        }
      },

      async updateClinicalNote(input: UpdatePatientClinicalNoteInput) {
        if (!deps.updateClinicalNote) {
          throw new Error('updateClinicalNote not supported on mobile runtime')
        }
        const result = await deps.updateClinicalNote({
          id: input.id,
          patient_id: input.patientId,
          title: input.title,
          body: input.body,
        })
        return {
          id: result.data.id,
          recordedAt: result.data.recorded_at,
          authorName: result.data.author_name ?? null,
          authorId: result.data.author_id ?? null,
          noteType: result.data.note_type,
          title: result.data.title,
          body: result.data.body,
        }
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

      async markMedicationAdministered(input: MarkMedicationAdministeredInput) {
        if (!deps.markMedicationAdministered) {
          throw new Error('markMedicationAdministered not supported on mobile runtime')
        }
        const result = await deps.markMedicationAdministered({
          id: input.id,
          patient_id: input.patientId,
        })
        return mapMedication(result.data)
      },

      async updatePatient() {
        throw new Error('updatePatient not supported on mobile runtime')
      },

      async uploadDocument() {
        throw new Error('uploadDocument not supported on mobile runtime')
      },

      async getDocumentSignedUrl() {
        throw new Error('getDocumentSignedUrl not supported on mobile runtime')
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

      async update(input: UpdateTaskInput): Promise<Task> {
        if (!deps.updateTask) {
          throw new Error('tasks.update not supported on mobile runtime')
        }
        const result = await deps.updateTask({
          id: input.id,
          status: input.status,
          priority: input.priority,
          lock_version: input.lockVersion,
        })
        return result.data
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

    inpatient: {
      async admit() {
        throw new Error('inpatient.admit not supported on mobile runtime')
      },
      async discharge() {
        throw new Error('inpatient.discharge not supported on mobile runtime')
      },
      async updateBedStatus() {
        throw new Error('inpatient.updateBedStatus not supported on mobile runtime')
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
      async listExpiringItems() {
        return { items: [], pageInfo: emptyPageInfo() }
      },
      async adjustStock() {
        return unsupportedMobileRuntimeMethod('fulfillment.adjustStock')
      },
      async createQueueItem() {
        return unsupportedMobileRuntimeMethod('fulfillment.createQueueItem')
      },
      async updateQueueItemStatus() {
        return unsupportedMobileRuntimeMethod('fulfillment.updateQueueItemStatus')
      },
      async acknowledgeAlert() {
        return unsupportedMobileRuntimeMethod('fulfillment.acknowledgeAlert')
      },
    },

    lab: {
      async listPanels() { return { panels: [], pageInfo: emptyPageInfo() } },
      async listPatientResults(_patientId: string) { return { orders: [] } },
      async createOrder() { throw new Error('lab.createOrder not supported on mobile runtime') },
      async enterResult() { throw new Error('lab.enterResult not supported on mobile runtime') },
      async approveResults() { throw new Error('lab.approveResults not supported on mobile runtime') },
      async getOrderResults() { return [] },
    },
    analytics: {
      async getBedOccupancyForecast() { return {} },
      async getRevenueLeakage() { return {} },
      async getVoiceEscalationMetrics() { return {} },
    },
    referrals: {
      async list() { return { referrals: [], count: 0 } },
      async get() { throw new Error('referrals.get not supported on mobile runtime') },
      async create() { throw new Error('referrals.create not supported on mobile runtime') },
      async updateStatus() { throw new Error('referrals.updateStatus not supported on mobile runtime') },
    },
    claims: {
      async list() { return { data: [], total: 0, page: 1, limit: 20, total_pages: 0 } },
      async get() { throw new Error('claims.get not supported on mobile runtime') },
      async create() { throw new Error('claims.create not supported on mobile runtime') },
      async update() { throw new Error('claims.update not supported on mobile runtime') },
      async updateStatus() { throw new Error('claims.updateStatus not supported on mobile runtime') },
      async uploadDocument() { throw new Error('claims.uploadDocument not supported on mobile runtime') },
    },
    network: {
      async listHospitals() { return { hospitals: [], pageInfo: emptyPageInfo() } },
      async getOccupancy() { return { hospitals: [], network_total_beds: 0, network_occupied_beds: 0, network_occupancy_rate: 0 } },
      async getRevenue() { return { hospitals: [], network_total_revenue_paisa: 0, network_total_invoices: 0 } },
      async getSatisfaction() { return { hospitals: [], network_avg_rating: 0, network_total_reviews: 0 } },
    },
    engagement: {
      async getHealthTimeline(patientId: string) { return { events: [], patient_id: patientId } },
      async getReminders() { return { reminders: [] } },
      async getHealthEducation() { return { articles: [] } },
      async createReminder() { throw new Error('engagement.createReminder not supported on mobile runtime') },
      async updateReminder() { throw new Error('engagement.updateReminder not supported on mobile runtime') },
      async deleteReminder() { throw new Error('engagement.deleteReminder not supported on mobile runtime') },
    },
    complianceExtended: {
      async getPatientConsents() { return unsupportedMobileRuntimeMethod('complianceExtended.getPatientConsents') },
      async getAuditLogs() { return unsupportedMobileRuntimeMethod('complianceExtended.getAuditLogs') },
      async getComplianceReports() { return unsupportedMobileRuntimeMethod('complianceExtended.getComplianceReports') },
      async getAnonymizationJobs() { return unsupportedMobileRuntimeMethod('complianceExtended.getAnonymizationJobs') },
      async createConsent() { return unsupportedMobileRuntimeMethod('complianceExtended.createConsent') },
      async updateConsent() { return unsupportedMobileRuntimeMethod('complianceExtended.updateConsent') },
      async generateReport() { return unsupportedMobileRuntimeMethod('complianceExtended.generateReport') },
      async createAnonymizationJob() { return unsupportedMobileRuntimeMethod('complianceExtended.createAnonymizationJob') },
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

    shifts: {
      async list(input?): Promise<ShiftListResponse> {
        if (!deps.listShifts) {
          return { data: [] }
        }
        const result = await deps.listShifts({ from: input?.from, to: input?.to })
        return {
          data: result.data.map((s) => ({
            id: s.id,
            tenant_id: s.tenant_id,
            staff_id: s.staff_id,
            department_id: s.department_id ?? null,
            shift_type: s.shift_type as Shift['shift_type'],
            starts_at: s.starts_at,
            ends_at: s.ends_at,
            status: s.status as Shift['status'],
            created_by: s.created_by ?? null,
            created_at: s.created_at,
            updated_at: s.updated_at,
          })),
        }
      },
      async clockIn(id: string): Promise<Shift> {
        if (!deps.clockIn) {
          throw new Error('clockIn not supported on mobile runtime')
        }
        const result = await deps.clockIn({ id })
        return {
          id: result.data.id,
          tenant_id: result.data.tenant_id,
          staff_id: result.data.staff_id,
          department_id: result.data.department_id ?? null,
          shift_type: result.data.shift_type as Shift['shift_type'],
          starts_at: result.data.starts_at,
          ends_at: result.data.ends_at,
          status: result.data.status as Shift['status'],
          created_by: result.data.created_by ?? null,
          created_at: result.data.created_at,
          updated_at: result.data.updated_at,
        }
      },
      async clockOut(id: string): Promise<Shift> {
        if (!deps.clockOut) {
          throw new Error('clockOut not supported on mobile runtime')
        }
        const result = await deps.clockOut({ id })
        return {
          id: result.data.id,
          tenant_id: result.data.tenant_id,
          staff_id: result.data.staff_id,
          department_id: result.data.department_id ?? null,
          shift_type: result.data.shift_type as Shift['shift_type'],
          starts_at: result.data.starts_at,
          ends_at: result.data.ends_at,
          status: result.data.status as Shift['status'],
          created_by: result.data.created_by ?? null,
          created_at: result.data.created_at,
          updated_at: result.data.updated_at,
        }
      },
    },
    dashboardLayout: {
      async get() {
        return null
      },
      async update() {
        return { success: true }
      },
    },
  }
}
