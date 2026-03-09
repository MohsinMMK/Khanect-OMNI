import { useMemo } from 'react'
import type { DashboardPreviewState } from '../components/dashboard-fixtures'
import {
  adminActionCards,
  adminAttentionItems,
  adminMetrics,
  lowerSummaryCards,
  providerShortcuts,
  sharedShortcuts,
} from '../components/dashboard-fixtures'

type UseDashboardControlTowerDataOptions = {
  previewState?: DashboardPreviewState
}

export function useDashboardControlTowerData({
  previewState = 'ready',
}: UseDashboardControlTowerDataOptions = {}) {
  return useMemo(
    () => ({
      state: previewState,
      metrics: adminMetrics,
      attentionItems: adminAttentionItems,
      actionCards: adminActionCards,
      summaryCards: lowerSummaryCards,
      sharedShortcuts,
      providerShortcuts,
    }),
    [previewState]
  )
}
