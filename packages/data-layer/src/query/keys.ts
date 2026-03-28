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
}

export const staffKeys = {
  all: ['staff'] as const,
  list: (input: StaffListInput = {}) => [...staffKeys.all, 'list', input] as const,
}

export const billingKeys = {
  all: ['billing'] as const,
  list: () => [...billingKeys.all, 'list'] as const,
}

export const complianceKeys = {
  all: ['compliance'] as const,
  list: () => [...complianceKeys.all, 'list'] as const,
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
}
