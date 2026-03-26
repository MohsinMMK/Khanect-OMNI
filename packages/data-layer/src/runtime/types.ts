import type {
  ScheduleEvent,
  ScheduleFormOptions,
  ScheduleSetStatusInput,
  ScheduleWindowInput,
} from '../contracts/schedule.js'
import type { TenantSession } from '../contracts/tenant.js'

export interface ScheduleWindowResult {
  events: ScheduleEvent[]
  warning?: string
}

export interface DataLayerRuntime {
  tenant: {
    getSession: () => Promise<TenantSession | null>
  }
  schedule: {
    listWindow: (input: ScheduleWindowInput) => Promise<ScheduleWindowResult>
    listFormOptions: (tenantId: string) => Promise<ScheduleFormOptions>
    setStatus: (input: ScheduleSetStatusInput) => Promise<ScheduleEvent>
  }
}
