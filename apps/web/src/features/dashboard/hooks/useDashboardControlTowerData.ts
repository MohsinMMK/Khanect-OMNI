import { useEffect, useMemo, useState } from 'react'
import { getWebTrpcClient } from '@/lib/trpc/client'
import type { DashboardPreviewState } from '../components/dashboard-fixtures'
import {
  getDashboardControlTowerFallbackData,
  type DashboardControlTowerData,
} from '../lib/dashboard-control-tower'

type UseDashboardControlTowerDataOptions = {
  previewState?: DashboardPreviewState
}

type DashboardControlTowerHookState = DashboardControlTowerData & {
  state: DashboardPreviewState
}

export function useDashboardControlTowerData({
  previewState = 'ready',
}: UseDashboardControlTowerDataOptions = {}) {
  const fallbackData = useMemo(() => getDashboardControlTowerFallbackData(), [])
  const [result, setResult] = useState<DashboardControlTowerHookState>(() => ({
    state: 'loading',
    ...fallbackData,
  }))

  useEffect(() => {
    if (previewState !== 'ready') {
      return
    }

    let isCancelled = false

    const trpc = getWebTrpcClient()

    void trpc.dashboard.controlTower
      .query()
      .then((data) => {
        if (isCancelled) {
          return
        }

        setResult({
          state: 'ready',
          ...data,
        })
      })
      .catch(() => {
        if (isCancelled) {
          return
        }

        setResult({
          state: 'error',
          ...fallbackData,
        })
      })

    return () => {
      isCancelled = true
    }
  }, [fallbackData, previewState])

  if (previewState !== 'ready') {
    return {
      state: previewState,
      ...fallbackData,
    }
  }

  return result
}
