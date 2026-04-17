/**
 * TanStack Query option builders for the analytics domain.
 */

import { queryOptions } from '@tanstack/react-query'
import { analyticsKeys } from '../queries/analytics.js'
import type { DataLayerRuntime } from '../runtime/types.js'

export function bedOccupancyForecastQueryOptions(runtime: DataLayerRuntime) {
  return queryOptions({
    queryKey: analyticsKeys.forecast(),
    queryFn: () => runtime.analytics.getBedOccupancyForecast(),
    staleTime: 60 * 60 * 1000,
  })
}

export function revenueLeakageQueryOptions(runtime: DataLayerRuntime) {
  return queryOptions({
    queryKey: analyticsKeys.revenueLeakage(),
    queryFn: () => runtime.analytics.getRevenueLeakage(),
    staleTime: 30 * 60 * 1000,
  })
}

export function voiceEscalationMetricsQueryOptions(runtime: DataLayerRuntime) {
  return queryOptions({
    queryKey: analyticsKeys.voiceEscalations(),
    queryFn: () => runtime.analytics.getVoiceEscalationMetrics(),
    staleTime: 10 * 60 * 1000,
  })
}
