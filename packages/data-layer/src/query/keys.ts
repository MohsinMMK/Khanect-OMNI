import type { ScheduleWindowInput } from '../contracts/schedule.js'
import type {
  FacilitiesJobListInput,
  FacilitiesAlertListInput,
  FacilitiesHistoryListInput,
} from '../contracts/facilities.js'
import type { PatientListInput } from '../contracts/patients.js'
import type { StaffListInput } from '../contracts/staff.js'
import type {
  FulfillmentQueueListInput,
  FulfillmentInventoryListInput,
  FulfillmentAlertListInput,
} from '../contracts/fulfillment.js'
import type { TaskListInput } from '../contracts/tasks.js'
import type { WardsListInput } from '../contracts/wards.js'
import type { AlertsListInput } from '../contracts/alerts.js'

export const tenantKeys = {
  all: ['tenant'] as const,
  session: () => [...tenantKeys.all, 'session'] as const,
}

export const scheduleKeys = {
  all: ['schedule'] as const,
  window: (input: ScheduleWindowInput) => [...scheduleKeys.all, 'window', input] as const,
  formOptions: (tenantId: string) => [...scheduleKeys.all, 'form-options', tenantId] as const,
}

export const facilitiesKeys = {
  all: ['facilities'] as const,
  jobs: (input: FacilitiesJobListInput) => [...facilitiesKeys.all, 'jobs', input] as const,
  alerts: (input: FacilitiesAlertListInput) => [...facilitiesKeys.all, 'alerts', input] as const,
  history: (input: FacilitiesHistoryListInput) => [...facilitiesKeys.all, 'history', input] as const,
}

export const patientKeys = {
  all: ['patients'] as const,
  list: (input: PatientListInput = {}) => [...patientKeys.all, 'list', input] as const,
  detail: (id: string) => [...patientKeys.all, 'detail', id] as const,
  record: (id: string) => [...patientKeys.all, 'record', id] as const,
  medications: (patientId: string) => [...patientKeys.all, 'medications', patientId] as const,
  documents: (patientId: string) => [...patientKeys.all, 'documents', patientId] as const,
}

export const staffKeys = {
  all: ['staff'] as const,
  list: (input: StaffListInput = {}) => [...staffKeys.all, 'list', input] as const,
}

export const billingKeys = {
  all: ['billing'] as const,
  list: () => [...billingKeys.all, 'list'] as const,
  summary: (patientId: string) => [...billingKeys.all, 'summary', patientId] as const,
}

export const complianceKeys = {
  all: ['compliance'] as const,
  list: () => [...complianceKeys.all, 'list'] as const,
  summary: (patientId: string) => [...complianceKeys.all, 'summary', patientId] as const,
}

export const documentsKeys = {
  all: ['documents'] as const,
  list: () => [...documentsKeys.all, 'list'] as const,
}

export const statisticsKeys = {
  all: ['statistics'] as const,
  overview: () => [...statisticsKeys.all, 'overview'] as const,
}

export const fulfillmentKeys = {
  all: ['fulfillment'] as const,
  board: (tenantId: string) => [...fulfillmentKeys.all, 'board', tenantId] as const,
  queue: (tenantId: string, input: FulfillmentQueueListInput = {}) => [...fulfillmentKeys.all, 'queue', tenantId, input] as const,
  inventory: (tenantId: string, input: FulfillmentInventoryListInput = {}) => [...fulfillmentKeys.all, 'inventory', tenantId, input] as const,
  alerts: (tenantId: string, input: FulfillmentAlertListInput = {}) => [...fulfillmentKeys.all, 'alerts', tenantId, input] as const,
  expiring: (tenantId: string, input: FulfillmentInventoryListInput = {}) => [...fulfillmentKeys.all, 'expiring', tenantId, input] as const,
}

export const tasksKeys = {
  all: ['tasks'] as const,
  list: (input: TaskListInput = undefined) => [...tasksKeys.all, 'list', input] as const,
}

export const wardsKeys = {
  all: ['wards'] as const,
  list: (input: WardsListInput = undefined) => [...wardsKeys.all, 'list', input] as const,
}

export const alertsKeys = {
  all: ['alerts'] as const,
  list: (input: AlertsListInput = undefined) => [...alertsKeys.all, 'list', input] as const,
}

export const inpatientKeys = {
  all: ['inpatient'] as const,
  wards: () => [...inpatientKeys.all, 'wards'] as const,
  bed: (bedId: string) => [...inpatientKeys.all, 'bed', bedId] as const,
  admit: () => [...inpatientKeys.all, 'admit'] as const,
  discharge: () => [...inpatientKeys.all, 'discharge'] as const,
}

export const dashboardLayoutKeys = {
  all: ['dashboard-layout'] as const,
  detail: (userId: string) => [...dashboardLayoutKeys.all, userId] as const,
}

export const engagementKeys = {
  all: ['engagement'] as const,
  timeline: (patientId: string) => [...engagementKeys.all, 'timeline', patientId] as const,
  reminders: (patientId: string) => [...engagementKeys.all, 'reminders', patientId] as const,
  education: (input: { language?: string; category?: string } = {}) => [...engagementKeys.all, 'education', input] as const,
}

export const complianceExtendedKeys = {
  all: ['compliance-extended'] as const,
  consents: (patientId: string) => [...complianceExtendedKeys.all, 'consents', patientId] as const,
  auditLogs: (input: { startDate?: string; endDate?: string; eventType?: string; userId?: string } = {}) =>
    [...complianceExtendedKeys.all, 'audit-logs', input] as const,
  reports: (tenantId: string) => [...complianceExtendedKeys.all, 'reports', tenantId] as const,
  anonymization: (tenantId: string) => [...complianceExtendedKeys.all, 'anonymization', tenantId] as const,
}

