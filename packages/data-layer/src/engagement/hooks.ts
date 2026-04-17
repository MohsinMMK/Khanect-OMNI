/**
 * Shared TanStack Query hooks for the engagement domain.
 */

import { useSuspenseQuery, useMutation, type UseMutationResult } from '@tanstack/react-query'
import type { DataLayerRuntime } from '../runtime/types.js'
import type {
  HealthTimelineResponse,
  ReminderListResponse,
  HealthEducationListResponse,
  CreateReminderInput,
  UpdateReminderInput,
  HealthEducationListInput,
} from '../contracts/engagement.js'
import {
  healthTimelineQueryOptions,
  appointmentRemindersQueryOptions,
  healthEducationQueryOptions,
  createReminderMutationOptions,
  updateReminderMutationOptions,
  deleteReminderMutationOptions,
} from './query-options.js'

export function useHealthTimeline(runtime: DataLayerRuntime, patientId: string) {
  return useSuspenseQuery<HealthTimelineResponse>(healthTimelineQueryOptions(runtime, patientId))
}

export function useAppointmentReminders(runtime: DataLayerRuntime, patientId: string) {
  return useSuspenseQuery<ReminderListResponse>(appointmentRemindersQueryOptions(runtime, patientId))
}

export function useHealthEducation(runtime: DataLayerRuntime, input?: HealthEducationListInput) {
  return useSuspenseQuery<HealthEducationListResponse>(healthEducationQueryOptions(runtime, input))
}

export function useCreateReminder(runtime: DataLayerRuntime): UseMutationResult<
  { id: string },
  Error,
  CreateReminderInput
> {
  return useMutation(createReminderMutationOptions(runtime))
}

export function useUpdateReminder(runtime: DataLayerRuntime): UseMutationResult<
  { success: boolean },
  Error,
  { id: string; input: UpdateReminderInput }
> {
  return useMutation(updateReminderMutationOptions(runtime))
}

export function useDeleteReminder(runtime: DataLayerRuntime): UseMutationResult<
  { success: boolean },
  Error,
  string
> {
  return useMutation(deleteReminderMutationOptions(runtime))
}
