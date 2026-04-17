/**
 * TanStack Query option builders for the engagement domain.
 */

import { queryOptions, mutationOptions } from '@tanstack/react-query'
import { engagementKeys } from '../query/keys.js'
import type { DataLayerRuntime } from '../runtime/types.js'
import type {
  HealthTimelineResponse,
  ReminderListResponse,
  CreateReminderInput,
  UpdateReminderInput,
  HealthEducationListResponse,
  HealthEducationListInput,
} from '../contracts/engagement.js'

export function healthTimelineQueryOptions(runtime: DataLayerRuntime, patientId: string) {
  return queryOptions<HealthTimelineResponse>({
    queryKey: engagementKeys.timeline(patientId),
    queryFn: () => runtime.engagement.getHealthTimeline(patientId),
    staleTime: 30_000,
  })
}

export function appointmentRemindersQueryOptions(runtime: DataLayerRuntime, patientId: string) {
  return queryOptions<ReminderListResponse>({
    queryKey: engagementKeys.reminders(patientId),
    queryFn: () => runtime.engagement.getReminders(patientId),
    staleTime: 30_000,
  })
}

export function healthEducationQueryOptions(runtime: DataLayerRuntime, input: HealthEducationListInput = {}) {
  return queryOptions<HealthEducationListResponse>({
    queryKey: engagementKeys.education(input),
    queryFn: () => runtime.engagement.getHealthEducation(input),
    staleTime: 5 * 60 * 1000,
  })
}

export function createReminderMutationOptions(runtime: DataLayerRuntime) {
  return mutationOptions({
    mutationFn: (input: CreateReminderInput) => runtime.engagement.createReminder(input),
  })
}

export function updateReminderMutationOptions(runtime: DataLayerRuntime) {
  return mutationOptions({
    mutationFn: ({ id, input }: { id: string; input: UpdateReminderInput }) =>
      runtime.engagement.updateReminder(id, input),
  })
}

export function deleteReminderMutationOptions(runtime: DataLayerRuntime) {
  return mutationOptions({
    mutationFn: (id: string) => runtime.engagement.deleteReminder(id),
  })
}
