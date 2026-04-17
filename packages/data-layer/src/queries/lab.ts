import { queryOptions } from '@tanstack/react-query'
import type { LabPanelListResponse, PatientLabResultsResponse } from '../contracts/lab.js'

export const labKeys = {
  all: ['lab'] as const,
  panels: () => [...labKeys.all, 'panels'] as const,
  patientResults: (patientId: string) => [...labKeys.all, 'patient-results', patientId] as const,
  orderResults: (fulfillmentItemId: string) => [...labKeys.all, 'order-results', fulfillmentItemId] as const,
}

export function labPanelsQueryOptions(
  fetcher: () => Promise<LabPanelListResponse>,
) {
  return queryOptions({
    queryKey: labKeys.panels(),
    queryFn: fetcher,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

export function patientLabResultsQueryOptions(
  patientId: string,
  fetcher: () => Promise<PatientLabResultsResponse>,
) {
  return queryOptions({
    queryKey: labKeys.patientResults(patientId),
    queryFn: fetcher,
    staleTime: 30 * 1000, // 30 seconds
  })
}
