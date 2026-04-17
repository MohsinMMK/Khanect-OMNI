/**
 * Shared TanStack Query hooks for the analytics domain.
 */

import { useSuspenseQuery, type UseSuspenseQueryResult } from '@tanstack/react-query'
import type { DataLayerRuntime } from '../runtime/types.js'
import type { BedOccupancyForecast, RevenueLeakageReport, VoiceEscalationMetrics } from '../contracts/statistics.js'
import {
  bedOccupancyForecastQueryOptions,
  revenueLeakageQueryOptions,
  voiceEscalationMetricsQueryOptions,
} from './query-options.js'

export function useBedOccupancyForecastQuery(
  runtime: DataLayerRuntime,
): UseSuspenseQueryResult<BedOccupancyForecast> {
  return useSuspenseQuery(bedOccupancyForecastQueryOptions(runtime))
}

export function useRevenueLeakageQuery(
  runtime: DataLayerRuntime,
): UseSuspenseQueryResult<RevenueLeakageReport> {
  return useSuspenseQuery(revenueLeakageQueryOptions(runtime))
}

export function useVoiceEscalationMetricsQuery(
  runtime: DataLayerRuntime,
): UseSuspenseQueryResult<VoiceEscalationMetrics> {
  return useSuspenseQuery(voiceEscalationMetricsQueryOptions(runtime))
}
