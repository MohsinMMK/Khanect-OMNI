import type { ScheduleWindowInput } from '../contracts/schedule.js'

export const tenantKeys = {
  all: ['tenant'] as const,
  session: () => [...tenantKeys.all, 'session'] as const,
}

export const scheduleKeys = {
  all: ['schedule'] as const,
  window: (input: ScheduleWindowInput) => [...scheduleKeys.all, 'window', input] as const,
  formOptions: (tenantId: string) => [...scheduleKeys.all, 'form-options', tenantId] as const,
}
