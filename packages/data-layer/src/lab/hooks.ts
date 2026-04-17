/**
 * Shared TanStack Query hooks for the lab domain.
 */

import {
  useSuspenseQuery,
  useMutation,
  type UseSuspenseQueryResult,
} from '@tanstack/react-query'
import type { DataLayerRuntime } from '../runtime/types.js'
import type {
  LabPanelListResponse,
  PatientLabResultsResponse,
  LabResult,
} from '../contracts/lab.js'
import type {
  CreateLabOrderInput,
  EnterLabResultInput,
  ApproveLabResultsInput,
} from '../contracts/lab.js'
import {
  labPanelsQueryOptions,
  patientLabResultsQueryOptions,
  labOrderResultsQueryOptions,
  createLabOrderMutationOptions,
  enterLabResultMutationOptions,
  approveLabResultsMutationOptions,
} from './query-options.js'

export function useLabPanelsQuery(
  runtime: DataLayerRuntime,
): UseSuspenseQueryResult<LabPanelListResponse> {
  return useSuspenseQuery(labPanelsQueryOptions(runtime))
}

export function usePatientLabResultsQuery(
  runtime: DataLayerRuntime,
  patientId: string,
): UseSuspenseQueryResult<PatientLabResultsResponse> {
  return useSuspenseQuery(patientLabResultsQueryOptions(runtime, patientId))
}

export function useLabOrderResultsQuery(
  runtime: DataLayerRuntime,
  fulfillmentItemId: string,
) {
  return useSuspenseQuery(labOrderResultsQueryOptions(runtime, fulfillmentItemId))
}

export function useCreateLabOrderMutation(runtime: DataLayerRuntime) {
  return useMutation(createLabOrderMutationOptions(runtime))
}

export function useEnterLabResultMutation(runtime: DataLayerRuntime) {
  return useMutation(enterLabResultMutationOptions(runtime))
}

export function useApproveLabResultsMutation(runtime: DataLayerRuntime) {
  return useMutation(approveLabResultsMutationOptions(runtime))
}
