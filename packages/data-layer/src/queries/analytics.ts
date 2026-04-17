import { queryOptions } from '@tanstack/react-query'
import type { BedOccupancyForecast, RevenueLeakageReport, VoiceEscalationMetrics } from '../contracts/statistics.js'

export const analyticsKeys = {
  all: ['analytics'] as const,
  forecast: () => [...analyticsKeys.all, 'bed-occupancy-forecast'] as const,
  revenueLeakage: () => [...analyticsKeys.all, 'revenue-leakage'] as const,
  voiceEscalations: () => [...analyticsKeys.all, 'voice-escalations'] as const,
}

export function bedOccupancyForecastQueryOptions(
  fetcher: () => Promise<BedOccupancyForecast>,
) {
  return queryOptions({
    queryKey: analyticsKeys.forecast(),
    queryFn: fetcher,
    staleTime: 60 * 60 * 1000, // 1 hour
  })
}

export function revenueLeakageQueryOptions(
  fetcher: () => Promise<RevenueLeakageReport>,
) {
  return queryOptions({
    queryKey: analyticsKeys.revenueLeakage(),
    queryFn: fetcher,
    staleTime: 30 * 60 * 1000, // 30 minutes
  })
}

export function voiceEscalationMetricsQueryOptions(
  fetcher: () => Promise<VoiceEscalationMetrics>,
) {
  return queryOptions({
    queryKey: analyticsKeys.voiceEscalations(),
    queryFn: fetcher,
    staleTime: 10 * 60 * 1000, // 10 minutes
  })
}
