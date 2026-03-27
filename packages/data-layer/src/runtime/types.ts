import type {
  ScheduleEvent,
  ScheduleFormOptions,
  ScheduleSetStatusInput,
  ScheduleWindowInput,
} from '../contracts/schedule.js'
import type { TablePageInfo } from '../contracts/table.js'
import type { TenantSession } from '../contracts/tenant.js'
import type { Patient, PatientDetail, PatientListInput } from '../contracts/patients.js'
import type { StaffMember, StaffListInput } from '../contracts/staff.js'
import type { BillingRecord } from '../contracts/billing.js'
import type { ComplianceItem } from '../contracts/compliance.js'
import type { Document } from '../contracts/documents.js'
import type { DashboardStats } from '../contracts/statistics.js'
import type {
  FulfillmentBoardResult,
  FulfillmentQueueResult,
  FulfillmentInventoryResult,
  FulfillmentAlertsResult,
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

export interface ScheduleWindowResult {
  events: ScheduleEvent[]
  warning?: string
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
  }
  staff: {
    list: (input?: StaffListInput) => Promise<StaffListResult>
  }
  billing: {
    list: () => Promise<BillingRecord[]>
  }
  compliance: {
    list: () => Promise<ComplianceItem[]>
  }
  documents: {
    list: () => Promise<Document[]>
  }
  statistics: {
    getOverview: () => Promise<DashboardStats>
  }
  fulfillment: {
    getBoard: (tenantId: string) => Promise<FulfillmentBoardResult>
    listQueue: (tenantId: string, input?: import('../contracts/fulfillment.js').FulfillmentQueueListInput) => Promise<FulfillmentQueueResult>
    listInventory: (tenantId: string, input?: import('../contracts/fulfillment.js').FulfillmentInventoryListInput) => Promise<FulfillmentInventoryResult>
    listAlerts: (tenantId: string, input?: import('../contracts/fulfillment.js').FulfillmentAlertListInput) => Promise<FulfillmentAlertsResult>
  }
  facilities: {
    listJobs: (input?: FacilitiesJobListInput) => Promise<FacilitiesJobListResult>
    listAlerts: (input?: FacilitiesAlertListInput) => Promise<FacilitiesAlertListResult>
    listHistory: (input?: FacilitiesHistoryListInput) => Promise<FacilitiesHistoryListResult>
  }
}
