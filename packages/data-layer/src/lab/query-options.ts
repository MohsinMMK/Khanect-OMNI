/**
 * TanStack Query option builders for the lab domain.
 */

import { queryOptions, mutationOptions } from '@tanstack/react-query'
import { labKeys } from '../queries/lab.js'
import type { DataLayerRuntime } from '../runtime/types.js'

export function labPanelsQueryOptions(runtime: DataLayerRuntime) {
  return queryOptions({
    queryKey: labKeys.panels(),
    queryFn: () => runtime.lab.listPanels(),
    staleTime: 5 * 60 * 1000,
  })
}

export function patientLabResultsQueryOptions(
  runtime: DataLayerRuntime,
  patientId: string,
) {
  return queryOptions({
    queryKey: labKeys.patientResults(patientId),
    queryFn: () => runtime.lab.listPatientResults(patientId),
    staleTime: 30 * 1000,
  })
}

export function labOrderResultsQueryOptions(
  runtime: DataLayerRuntime,
  fulfillmentItemId: string,
) {
  return queryOptions({
    queryKey: labKeys.orderResults(fulfillmentItemId),
    queryFn: () => runtime.lab.getOrderResults({ fulfillmentItemId }),
    staleTime: 10 * 1000,
  })
}

export function createLabOrderMutationOptions(runtime: DataLayerRuntime) {
  return mutationOptions({
    mutationFn: (input: import('../contracts/lab.js').CreateLabOrderInput) => runtime.lab.createOrder(input),
  })
}

export function enterLabResultMutationOptions(runtime: DataLayerRuntime) {
  return mutationOptions({
    mutationFn: (input: import('../contracts/lab.js').EnterLabResultInput) => runtime.lab.enterResult(input),
  })
}

export function approveLabResultsMutationOptions(runtime: DataLayerRuntime) {
  return mutationOptions({
    mutationFn: (input: import('../contracts/lab.js').ApproveLabResultsInput) => runtime.lab.approveResults(input),
  })
}
