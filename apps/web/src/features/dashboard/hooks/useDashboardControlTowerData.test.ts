import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useDashboardControlTowerData } from './useDashboardControlTowerData'

describe('useDashboardControlTowerData', () => {
  it('returns the ready control-tower contract by default', () => {
    const { result } = renderHook(() => useDashboardControlTowerData())

    expect(result.current.state).toBe('ready')
    expect(result.current.metrics).toHaveLength(4)
    expect(result.current.attentionItems).toHaveLength(4)
    expect(result.current.actionCards).toHaveLength(6)
    expect(result.current.summaryCards).toHaveLength(3)
    expect(result.current.sharedShortcuts).toHaveLength(6)
    expect(result.current.providerShortcuts).toHaveLength(4)
  })

  it.each(['loading', 'empty', 'error'] as const)(
    'returns the %s preview state while preserving the control-tower data contract',
    (previewState) => {
      const { result } = renderHook(() =>
        useDashboardControlTowerData({ previewState })
      )

      expect(result.current.state).toBe(previewState)
      expect(result.current.metrics).toHaveLength(4)
      expect(result.current.attentionItems).toHaveLength(4)
      expect(result.current.actionCards).toHaveLength(6)
      expect(result.current.summaryCards).toHaveLength(3)
    }
  )
})
