import type {
  NetworkOccupancyResponse,
  NetworkRevenueResponse,
  NetworkSatisfactionResponse,
} from '../contracts/statistics.js'

import type {
  CreateReferralInput,
  UpdateReferralStatusInput,
  ReferralListResponse,
  ReferralDetail,
  NetworkHospitalListResponse,
} from '../contracts/referrals.js'

import type {
  CreateInsuranceClaimInput,
  UpdateInsuranceClaimInput,
  UpdateClaimStatusInput,
  UploadClaimDocumentInput,
  ClaimListResponse,
  InsuranceClaim,
  ClaimDocument,
  ClaimListCriteria,
} from '../contracts/claims.js'

import type {
  LabPanelListResponse,
  PatientLabResultsResponse,
  CreateLabOrderInput,
  EnterLabResultInput,
  ApproveLabResultsInput,
  LabOrderResultsInput,
} from '../contracts/lab.js'

import type {
  ScheduleEvent,
  ScheduleFormOptions,
  ScheduleSetStatusInput,
  ScheduleWindowInput,
} from '../contracts/schedule.js'
import type { TablePageInfo } from '../contracts/table.js'
import type { TenantSession } from '../contracts/tenant.js'
import type {
  Patient,
  PatientDetail,
  PatientListInput,
  PatientRecordDetail,
  PatientVital,
  PatientClinicalNote,
  PatientDiagnosis,
  PatientMedication,
  PatientMedicationsListResult,
  CreatePatientVitalInput,
  CreatePatientClinicalNoteInput,
  CreatePatientDiagnosisInput,
  CreatePatientMedicationInput,
  UpdatePatientInput,
  UpdatePatientDiagnosisInput,
  UpdatePatientClinicalNoteInput,
  MarkMedicationAdministeredInput,
} from '../contracts/patients.js'
import type { StaffMember, StaffListInput } from '../contracts/staff.js'
import type { BillingRecord } from '../contracts/billing.js'
import type { ComplianceItem } from '../contracts/compliance.js'
import type { Document, CreatePatientDocumentInput, PatientDocument } from '../contracts/documents.js'
import type { CreateAppointmentInput, Appointment } from '../contracts/appointments.js'
import type { DashboardStats } from '../contracts/statistics.js'
import type {
  FulfillmentBoardResult,
  FulfillmentQueueResult,
  FulfillmentInventoryResult,
  FulfillmentAlertsResult,
  AdjustStockInput,
  CreateQueueItemInput,
  UpdateQueueItemStatusInput,
  AcknowledgeAlertInput,
} from '../contracts/fulfillment.js'
import type {
  FacilitiesJob,
  FacilitiesAlert,
  FacilitiesJobListInput,
  FacilitiesAlertListInput,
  FacilitiesHistoryListInput,
} from '../contracts/facilities.js'
import type {
  AiQueryRequest,
  AiQueryResponse,
} from '../contracts/ai.js'
import type { Task, TaskListResponse, TaskListInput, UpdateTaskInput } from '../contracts/tasks.js'
import type { WardsListResponse, WardsListInput } from '../contracts/wards.js'
import type { AlertsListResponse, AlertsListInput } from '../contracts/alerts.js'
import type { BillingSummary } from '../contracts/billing.js'
import type { ComplianceSummary } from '../contracts/compliance.js'
import type {
  DashboardLayoutValue,
  UpdateDashboardLayoutInput,
} from '../contracts/dashboard-layout.js'
import type { Shift, ShiftListResponse } from '../contracts/shift.js'
import type {
  HealthTimelineResponse,
  ReminderListResponse,
  CreateReminderInput,
  UpdateReminderInput,
  HealthEducationListResponse,
  HealthEducationListInput,
} from '../contracts/engagement.js'
import type {
  PatientConsentListResponse,
  AuditLogListResponse,
  AuditLogListInput,
  ComplianceReportListResponse,
  GenerateReportInput,
  AnonymizationJobListResponse,
  CreateAnonymizationJobInput,
  CreateConsentInput,
  UpdateConsentInput,
} from '../contracts/compliance-extended.js'
import type {
  AdmitPatientInput,
  AdmitPatientResult,
  DischargePatientInput,
  DischargePatientResult,
  UpdateBedStatusInput,
} from '../contracts/inpatient.js'

export interface ScheduleWindowResult {
  events: ScheduleEvent[]
  warning?: string
  /** True when the window holds more events than `events` (a row cap or the page limit cut it). */
  truncated?: boolean
}

export interface PatientListResult {
  patients: Patient[]
  pageInfo: TablePageInfo
  warning?: string
}

export interface StaffListResult {
  staff: StaffMember[]
  pageInfo: TablePageInfo
  warning?: string
}

export interface FacilitiesJobListResult {
  jobs: FacilitiesJob[]
  pageInfo: TablePageInfo
  warning?: string
}

export interface FacilitiesAlertListResult {
  alerts: FacilitiesAlert[]
  pageInfo: TablePageInfo
  warning?: string
}

export interface FacilitiesHistoryListResult {
  items: FacilitiesJob[]
  pageInfo: TablePageInfo
  warning?: string
}

export interface AiRuntime {
  query: (input: AiQueryRequest) => Promise<AiQueryResponse>
  stream: (input: AiQueryRequest) => Promise<Response>
}

export interface DataLayerRuntime {
  tenant: {
    getSession: () => Promise<TenantSession | null>
  }
  ai: AiRuntime
  schedule: {
    listWindow: (input: ScheduleWindowInput) => Promise<ScheduleWindowResult>
    listFormOptions: (tenantId: string) => Promise<ScheduleFormOptions>
    setStatus: (input: ScheduleSetStatusInput) => Promise<ScheduleEvent>
  }
  patients: {
    list: (input?: PatientListInput) => Promise<PatientListResult>
    getById: (id: string) => Promise<PatientDetail>
    getRecord: (id: string) => Promise<PatientRecordDetail>
    listMedications: (patientId: string) => Promise<PatientMedicationsListResult>
    recordVital: (input: CreatePatientVitalInput) => Promise<PatientVital>
    addClinicalNote: (input: CreatePatientClinicalNoteInput) => Promise<PatientClinicalNote>
    updateClinicalNote: (input: UpdatePatientClinicalNoteInput) => Promise<PatientClinicalNote>
    addDiagnosis: (input: CreatePatientDiagnosisInput) => Promise<PatientDiagnosis>
    updateDiagnosis: (input: UpdatePatientDiagnosisInput) => Promise<PatientDiagnosis>
    prescribeMedication: (input: CreatePatientMedicationInput) => Promise<PatientMedication>
    markMedicationAdministered: (input: MarkMedicationAdministeredInput) => Promise<PatientMedication>
    updatePatient: (input: UpdatePatientInput) => Promise<PatientDetail>
    uploadDocument: (input: CreatePatientDocumentInput) => Promise<PatientDocument>
    getDocumentSignedUrl: (documentId: string) => Promise<{ signedUrl: string }>
  }
  staff: {
    list: (input?: StaffListInput) => Promise<StaffListResult>
  }
  billing: {
    list: () => Promise<BillingRecord[]>
    summary: (patientId: string) => Promise<BillingSummary>
  }
  compliance: {
    list: () => Promise<ComplianceItem[]>
    summary: (patientId: string) => Promise<ComplianceSummary>
  }
  tasks: {
    list: (input?: TaskListInput) => Promise<TaskListResponse>
    update: (input: UpdateTaskInput) => Promise<Task>
  }
  wards: {
    list: (input?: WardsListInput) => Promise<WardsListResponse>
  }
  inpatient: {
    admit: (input: AdmitPatientInput) => Promise<AdmitPatientResult>
    discharge: (input: DischargePatientInput) => Promise<DischargePatientResult>
    updateBedStatus: (input: UpdateBedStatusInput) => Promise<{ success: boolean }>
  }
  alerts: {
    list: (input?: AlertsListInput) => Promise<AlertsListResponse>
  }
  documents: {
    list: () => Promise<Document[]>
  }
  appointments: {
    create: (input: CreateAppointmentInput) => Promise<Appointment>
  }
  statistics: {
    getOverview: () => Promise<DashboardStats>
  }
  fulfillment: {
    // Web/runtime adapters must derive or validate tenantId from the authenticated session.
    // Callers must not pass arbitrary tenant IDs from untrusted UI state.
    getBoard: (tenantId: string) => Promise<FulfillmentBoardResult>
    listQueue: (tenantId: string, input?: import('../contracts/fulfillment.js').FulfillmentQueueListInput) => Promise<FulfillmentQueueResult>
    listInventory: (tenantId: string, input?: import('../contracts/fulfillment.js').FulfillmentInventoryListInput) => Promise<FulfillmentInventoryResult>
    listAlerts: (tenantId: string, input?: import('../contracts/fulfillment.js').FulfillmentAlertListInput) => Promise<FulfillmentAlertsResult>
    adjustStock: (input: AdjustStockInput) => Promise<{ success: boolean }>
    createQueueItem: (input: CreateQueueItemInput) => Promise<import('../contracts/fulfillment.js').FulfillmentQueueItem>
    updateQueueItemStatus: (input: UpdateQueueItemStatusInput) => Promise<{ success: boolean }>
    acknowledgeAlert: (input: AcknowledgeAlertInput) => Promise<{ success: boolean }>
    listExpiringItems: (tenantId: string, input?: import('../contracts/fulfillment.js').FulfillmentInventoryListInput) => Promise<FulfillmentInventoryResult>
  }
  lab: {
    listPanels: () => Promise<LabPanelListResponse>
    listPatientResults: (patientId: string) => Promise<PatientLabResultsResponse>
    createOrder: (input: CreateLabOrderInput) => Promise<import('../contracts/fulfillment.js').FulfillmentQueueItem>
    enterResult: (input: EnterLabResultInput) => Promise<import('../contracts/lab.js').LabResult>
    approveResults: (input: ApproveLabResultsInput) => Promise<import('../contracts/fulfillment.js').FulfillmentQueueItem>
    getOrderResults: (input: LabOrderResultsInput) => Promise<import('../contracts/lab.js').LabResult[]>
  }
  analytics: {
    getBedOccupancyForecast: () => Promise<any>
    getRevenueLeakage: () => Promise<any>
    getVoiceEscalationMetrics: () => Promise<any>
  }
  referrals: {
    list: (direction?: string) => Promise<ReferralListResponse>
    get: (id: string) => Promise<ReferralDetail>
    create: (input: CreateReferralInput) => Promise<import('../contracts/referrals.js').Referral>
    updateStatus: (id: string, input: UpdateReferralStatusInput) => Promise<import('../contracts/referrals.js').Referral>
  }
  claims: {
    list: (criteria?: ClaimListCriteria) => Promise<ClaimListResponse>
    get: (id: string) => Promise<InsuranceClaim>
    create: (input: CreateInsuranceClaimInput) => Promise<InsuranceClaim>
    update: (id: string, input: UpdateInsuranceClaimInput) => Promise<InsuranceClaim>
    updateStatus: (id: string, input: UpdateClaimStatusInput) => Promise<InsuranceClaim>
    uploadDocument: (id: string, input: UploadClaimDocumentInput) => Promise<ClaimDocument>
  }
  network: {
    listHospitals: () => Promise<NetworkHospitalListResponse>
    getOccupancy: () => Promise<NetworkOccupancyResponse>
    getRevenue: () => Promise<NetworkRevenueResponse>
    getSatisfaction: () => Promise<NetworkSatisfactionResponse>
  }
  engagement: {
    getHealthTimeline: (patientId: string) => Promise<HealthTimelineResponse>
    getReminders: (patientId: string) => Promise<ReminderListResponse>
    getHealthEducation: (input?: HealthEducationListInput) => Promise<HealthEducationListResponse>
    createReminder: (input: CreateReminderInput) => Promise<{ id: string }>
    updateReminder: (id: string, input: UpdateReminderInput) => Promise<{ success: boolean }>
    deleteReminder: (id: string) => Promise<{ success: boolean }>
  }
  complianceExtended: {
    // Tenant-scoped compliance methods are platform/web-only unless a mobile adapter
    // has an authenticated tenant source and explicit support for the domain.
    getPatientConsents: (patientId: string) => Promise<PatientConsentListResponse>
    getAuditLogs: (input: AuditLogListInput) => Promise<AuditLogListResponse>
    getComplianceReports: (tenantId: string) => Promise<ComplianceReportListResponse>
    getAnonymizationJobs: (tenantId: string) => Promise<AnonymizationJobListResponse>
    createConsent: (input: CreateConsentInput) => Promise<{ id: string }>
    updateConsent: (id: string, input: UpdateConsentInput) => Promise<{ success: boolean }>
    generateReport: (input: GenerateReportInput) => Promise<{ id: string }>
    createAnonymizationJob: (input: CreateAnonymizationJobInput) => Promise<{ id: string }>
  }
  facilities: {
    listJobs: (input?: FacilitiesJobListInput) => Promise<FacilitiesJobListResult>
    listAlerts: (input?: FacilitiesAlertListInput) => Promise<FacilitiesAlertListResult>
    listHistory: (input?: FacilitiesHistoryListInput) => Promise<FacilitiesHistoryListResult>
  }
  shifts: {
    list: (input?: { from?: string; to?: string }) => Promise<ShiftListResponse>
    clockIn: (id: string) => Promise<Shift>
    clockOut: (id: string) => Promise<Shift>
  }
  dashboardLayout: {
    get: () => Promise<DashboardLayoutValue | null>
    update: (input: UpdateDashboardLayoutInput) => Promise<{ success: boolean }>
  }
}
